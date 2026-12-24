
const pool = require('../config/database');
const orderModel = require('./orderModel');

// Sai lệch thời gian tối đa khi SePay ghi nhận giao dịch
// sớm hơn thời điểm tạo đơn.
const MAX_BANK_TIME_SKEW_SECONDS = 60;
const MAX_RECEIVE_AFTER_ORDER_SECONDS = 120;
const MAX_RECEIVE_AFTER_BANK_SECONDS = 120;

// Thời hạn thanh toán: 24 giờ.
const PAYMENT_EXPIRY_SECONDS = 24 * 60 * 60;

function isAmountMatched(orderAmount, transactionAmount) {
    const match = String(orderAmount).match(/^([1-9]\d*)(?:\.00)?$/);
    return Boolean(match) && match[1] === String(transactionAmount);
}

async function recordAndApply(tx) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Ghi nhận giao dịch, không ghi trùng ID SePay.
        try {
            await connection.execute(
                `INSERT INTO sepay_transactions
                    (sepay_id, amount, bank_time_vn, order_id, result)
                 VALUES (?, ?, ?, ?, 'review')`,
                [tx.id, tx.amount, tx.dateVN, tx.orderId]
            );
        } catch (error) {
            if (error.code !== 'ER_DUP_ENTRY') {
                throw error;
            }
        }

        // Lấy giao dịch đã lưu.
        const [transactions] = await connection.execute(
            `SELECT
                sepay_id,
                amount,
                DATE_FORMAT(bank_time_vn, '%Y-%m-%d %H:%i:%s') AS bank_time_vn,
                order_id,
                result,
                UNIX_TIMESTAMP(received_at) AS received_epoch
             FROM sepay_transactions
             WHERE sepay_id = ?
             FOR UPDATE`,
            [tx.id]
        );

        const savedTransaction = transactions[0];

        if (!savedTransaction) {
            throw new Error('Không tìm thấy giao dịch SePay');
        }

        // Kiểm tra dữ liệu giao dịch gửi lại.
        if (
            Number(savedTransaction.amount) !== Number(tx.amount) ||
            Number(savedTransaction.order_id) !== Number(tx.orderId) ||
            savedTransaction.bank_time_vn !== tx.dateVN
        ) {
            await connection.commit();
            return 'duplicate_conflict';
        }

        // Không xử lý lại giao dịch đã thanh toán.
        if (savedTransaction.result === 'paid') {
            await connection.commit();
            return 'duplicate';
        }

        // Chỉ xử lý lại review hoặc before_order.
        if (
            savedTransaction.result !== 'review' &&
            savedTransaction.result !== 'before_order'
        ) {
            await connection.commit();
            return 'duplicate';
        }

        let result = 'no_order_code';

        if (tx.orderId !== null) {
            const [orders] = await connection.execute(
                `SELECT
                    id,
                    total_amount,
                    payment_method,
                    payment_status,
                    status,
                    UNIX_TIMESTAMP(created_at) AS created_epoch
                 FROM orders
                 WHERE id = ?
                 FOR UPDATE`,
                [tx.orderId]
            );

            const order = orders[0];

            if (!order) {
                result = 'order_not_found';
            } else if (order.status === 'cancelled') {
                result = 'cancelled';
            } else if (order.payment_method !== 'bank_transfer') {
                result = 'wrong_method';
            } else if (order.payment_status !== 'unpaid') {
                result = 'already_paid';
            } else if (!isAmountMatched(order.total_amount, tx.amount)) {
                result = 'amount_mismatch';
            } else {
                const createdEpoch = Number(order.created_epoch);
                const bankEpoch = Number(tx.epoch);
                const receivedEpoch = Number(savedTransaction.received_epoch);

                if (
                    !Number.isFinite(createdEpoch) ||
                    !Number.isFinite(bankEpoch) ||
                    !Number.isFinite(receivedEpoch)
                ) {
                    result = 'invalid_time';
                } else if (
                    bankEpoch > createdEpoch + PAYMENT_EXPIRY_SECONDS
                ) {
                    // Giao dịch được thực hiện sau hạn thanh toán.
                    result = 'payment_expired';
                } else if (receivedEpoch < createdEpoch) {
                    result = 'before_order';
                } else if (bankEpoch >= createdEpoch) {
                    // Giao dịch được thực hiện sau khi tạo đơn.
                    const updated = await orderModel.markBankTransferPaid(
                        connection,
                        tx.orderId
                    );

                    if (!updated) {
                        throw new Error('Không thể cập nhật trạng thái thanh toán');
                    }

                    result = 'paid';
                } else {
                    // Xử lý sai lệch thời gian nhỏ.
                    const bankTimeSkew = createdEpoch - bankEpoch;
                    const receiveAfterOrder = receivedEpoch - createdEpoch;
                    const receiveAfterBank = receivedEpoch - bankEpoch;

                    const timingIsAcceptable =
                        bankTimeSkew <= MAX_BANK_TIME_SKEW_SECONDS &&
                        receiveAfterOrder >= 0 &&
                        receiveAfterOrder <= MAX_RECEIVE_AFTER_ORDER_SECONDS &&
                        receiveAfterBank >= 0 &&
                        receiveAfterBank <= MAX_RECEIVE_AFTER_BANK_SECONDS;

                    if (!timingIsAcceptable) {
                        result = 'before_order';
                    } else {
                        const updated = await orderModel.markBankTransferPaid(
                            connection,
                            tx.orderId
                        );

                        if (!updated) {
                            throw new Error('Không thể cập nhật trạng thái thanh toán');
                        }

                        result = 'paid';
                    }
                }
            }
        }

        // Cập nhật kết quả xử lý giao dịch.
        await connection.execute(
            `UPDATE sepay_transactions
             SET result = ?
             WHERE sepay_id = ?`,
            [result, tx.id]
        );

        await connection.commit();

        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = { recordAndApply };
