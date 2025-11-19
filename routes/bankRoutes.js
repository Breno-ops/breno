const router = require('express').Router()
const TransactionController = require('../controllers/TransactionController')
const checkAuth = require('../helpers/auth').checkAuth

router.get('/dashboard', checkAuth, TransactionController.dashboard)

router.get('/depositar', checkAuth, TransactionController.depositar)
router.post('/depositar', checkAuth, TransactionController.depositarPost)

router.get('/sacar', checkAuth, TransactionController.sacar)
router.post('/sacar', checkAuth, TransactionController.sacarPost)

router.get('/transferir', checkAuth, TransactionController.transferir)
router.post('/transferir', checkAuth, TransactionController.transferirPost)

router.get('/meus-dados', checkAuth, TransactionController.meusDados)
router.post('/meus-dados', checkAuth, TransactionController.meusDadosPost)

module.exports = router
