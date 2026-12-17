const mongoose = require("mongoose");

const isReplicaSetUnsupportedError = (error) => {
  const msg = String(error?.message || "");
  return (
    error?.code === 20 ||
    error?.codeName === "IllegalOperation" ||
    msg.includes("Transaction numbers are only allowed on a replica set") ||
    msg.includes("Sessions are not supported")
  );
};

const supportsTransactions = () => {
  const topology = mongoose.connection?.client?.topology;
  const type = topology?.description?.type;
  return type === "ReplicaSetWithPrimary" || type === "Sharded";
};

/**
 * Executes `work(session)` inside a MongoDB ACID transaction when connected
 * to a replica set or sharded cluster, and transparently falls back to
 * `work(null)` on standalone MongoDB instances (with optional `onFallbackRollback`).
 */
const runWithTransaction = async (work, { onFallbackRollback } = {}) => {
  if (supportsTransactions()) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return result;
    } catch (error) {
      if (!isReplicaSetUnsupportedError(error)) {
        throw error;
      }
    } finally {
      await session.endSession();
    }
  }

  try {
    return await work(null);
  } catch (error) {
    if (onFallbackRollback) {
      await onFallbackRollback(error);
    }
    throw error;
  }
};

module.exports = { runWithTransaction };
