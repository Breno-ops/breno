const { DataTypes } = require('sequelize')
const db = require('../db/conn')
const User = require('./User')

const Transaction = db.define('Transaction', {
  tipo: { // DEPOSITO, SAQUE, TRANSFERENCIA
    type: DataTypes.STRING,
    allowNull: false,
  },
  valor: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  contaDestino: {
    type: DataTypes.STRING,
    allowNull: true, // só para transferência
  },
})

Transaction.belongsTo(User)
User.hasMany(Transaction)

module.exports = Transaction
