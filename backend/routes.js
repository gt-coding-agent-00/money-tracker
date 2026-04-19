const express = require('express');
const router = express.Router();

const transactionController = require('./controllers/transactionController');
const accountController = require('./controllers/accountController');
const categoryController = require('./controllers/categoryController');

// Transaction routes
router.post('/transactions', transactionController.addTransaction);
router.put('/transactions/:id', transactionController.updateTransaction);
router.delete('/transactions/:id', transactionController.deleteTransaction);
router.get('/transactions', transactionController.getAllTransactions);
router.get('/transactions/:id', transactionController.getSingleTransaction);

// Account routes
router.post('/accounts', accountController.addAccount);
router.put('/accounts/:id', accountController.updateAccount);
router.delete('/accounts/:id', accountController.deleteAccount);
router.get('/accounts', accountController.getAllAccounts);

// Transaction Type and Category routes (legacy)
router.get('/trtype/', transactionController.getAllTransactionTypes);
router.get('/trcat/:trtypeId', transactionController.getTransactionCategoriesByType);

// Custom Categories routes
router.get('/categories', categoryController.getAllCategories);
router.get('/categories/:id', categoryController.getCategoryById);
router.post('/categories', categoryController.createCategory);
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);
router.get('/categories/:id/usage', categoryController.checkCategoryUsage);

module.exports = router;