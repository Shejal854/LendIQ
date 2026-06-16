const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:         { type: DataTypes.STRING, allowNull: false },
  email:        { type: DataTypes.STRING, allowNull: false, unique: true },
  password:     { type: DataTypes.STRING, allowNull: false },
  role:         { type: DataTypes.ENUM('borrower','lender','admin'), defaultValue: 'borrower' },
  phone:        { type: DataTypes.STRING },
  income:       { type: DataTypes.FLOAT },
  creditScore:  { type: DataTypes.INTEGER },
  isVerified:   { type: DataTypes.BOOLEAN, defaultValue: false },
  walletBalance:{ type: DataTypes.FLOAT, defaultValue: 0 }
}, { tableName: 'users', underscored: true });

const Loan = sequelize.define('Loan', {
  id:             { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  borrowerId:     { type: DataTypes.UUID, allowNull: false },
  lenderId:       { type: DataTypes.UUID },
  amount:         { type: DataTypes.FLOAT, allowNull: false },
  interestRate:   { type: DataTypes.FLOAT, allowNull: false },
  tenure:         { type: DataTypes.INTEGER, allowNull: false },
  purpose:        { type: DataTypes.STRING, allowNull: false },
  status:         { type: DataTypes.ENUM('pending','approved','funded','active','completed','rejected'), defaultValue: 'pending' },
  creditRisk:     { type: DataTypes.ENUM('low','medium','high'), defaultValue: 'medium' },
  mlScore:        { type: DataTypes.FLOAT },
  emi:            { type: DataTypes.FLOAT },
  totalRepayable: { type: DataTypes.FLOAT },
  paidAmount:     { type: DataTypes.FLOAT, defaultValue: 0 },
  description:    { type: DataTypes.TEXT },
  rejectionReason:{ type: DataTypes.STRING },
  fundedAt:       { type: DataTypes.DATE },
  dueDate:        { type: DataTypes.DATE }
}, { tableName: 'loans', underscored: true });

const Transaction = sequelize.define('Transaction', {
  id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  loanId:      { type: DataTypes.UUID },
  fromUserId:  { type: DataTypes.UUID },
  toUserId:    { type: DataTypes.UUID },
  amount:      { type: DataTypes.FLOAT, allowNull: false },
  type:        { type: DataTypes.ENUM('fund','repayment','withdrawal','deposit') },
  status:      { type: DataTypes.ENUM('pending','completed','failed'), defaultValue: 'completed' },
  note:        { type: DataTypes.STRING }
}, { tableName: 'transactions', underscored: true });

const Repayment = sequelize.define('Repayment', {
  id:            { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  loanId:        { type: DataTypes.UUID },
  dueDate:       { type: DataTypes.DATE, allowNull: false },
  amount:        { type: DataTypes.FLOAT, allowNull: false },
  paid:          { type: DataTypes.BOOLEAN, defaultValue: false },
  paidAt:        { type: DataTypes.DATE },
  installmentNo: { type: DataTypes.INTEGER }
}, { tableName: 'repayments', underscored: true });

User.hasMany(Loan, { foreignKey: 'borrowerId', as: 'borrowedLoans' });
User.hasMany(Loan, { foreignKey: 'lenderId',   as: 'fundedLoans' });
Loan.belongsTo(User, { foreignKey: 'borrowerId', as: 'borrower' });
Loan.belongsTo(User, { foreignKey: 'lenderId',   as: 'lender' });
Loan.hasMany(Repayment,   { foreignKey: 'loanId', as: 'repayments' });
Loan.hasMany(Transaction, { foreignKey: 'loanId', as: 'transactions' });

module.exports = { User, Loan, Transaction, Repayment };
