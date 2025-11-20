const Transaction = require('../models/Transaction')
const User = require('../models/User')
const { Sequelize } = require("sequelize");

module.exports = class TransactionController {

    // DASHBOARD
static async dashboard(req, res) {
  try {
    const userId = req.session.userid

    if (!userId) {
      return res.redirect('/login')
    }

    // 🔹 Buscar a conta (dados "crus", sem prototype)
    const conta = await User.findOne({
      where: { id: userId },
      raw: true,
    })

    if (!conta) {
      return res.redirect('/login')
    }

    // 🔹 Buscar transações dessa conta
    const transacoes = await Transaction.findAll({
      where: { UserId: userId },
      order: [['createdAt', 'DESC']],
      raw: true,
    })

    console.log('>>> CONTA ENVIADA PRA VIEW:', conta)
    console.log('>>> SALDO ENVIADO PRA VIEW:', conta.saldo)

    res.render('bank/dashboard', {
      conta,
      transacoes,
    })
  } catch (err) {
    console.log('Erro no dashboard:', err)
    res.redirect('/login')
  }
}

    // DEPOSITAR
    static depositar(req, res) {
        res.render('bank/depositar')
    }

    static async depositarPost(req, res) {
        const { valor } = req.body
        const userId = req.session.userid

        const user = await User.findOne({ where: { id: userId } })

        await User.update(
            { saldo: Number(user.saldo) + Number(valor) },
            { where: { id: userId } }
        )

        await Transaction.create({
            tipo: 'DEPOSITO',
            valor,
            UserId: userId
        })

        req.flash('message', 'Depósito realizado!')
        req.session.save(() => res.redirect('/bank/dashboard'))
    }

    // SACAR
    static sacar(req, res) {
        res.render('bank/sacar')
    }

    static async sacarPost(req, res) {
        const { valor } = req.body
        const userId = req.session.userid

        const user = await User.findOne({ where: { id: userId } })

        if (Number(valor) > Number(user.saldo)) {
            req.flash('message', 'Saldo insuficiente!')
            return req.session.save(() => res.redirect('/bank/sacar'))
        }

        await User.update(
            { saldo: Number(user.saldo) - Number(valor) },
            { where: { id: userId } }
        )

        await Transaction.create({
            tipo: 'SAQUE',
            valor,
            UserId: userId
        })

        req.flash('message', 'Saque realizado!')
        req.session.save(() => res.redirect('/bank/dashboard'))
    }

    // TRANSFERIR
static transferir(req, res) {
    res.render('bank/transferir')
}

static async transferirPost(req, res) {
    let { cpfDestino, valor } = req.body
    const userId = req.session.userid

    // remove tudo que não seja número
    cpfDestino = cpfDestino.replace(/\D/g, "")

    const origem = await User.findOne({ where: { id: userId }, raw: true })
    const destino = await User.findOne({
    where: { cpf: Sequelize.where(
        Sequelize.fn('REPLACE', Sequelize.fn('REPLACE', Sequelize.fn('REPLACE', Sequelize.col('cpf'), '.', ''), '-', ''), '', ''),
        cpfDestino
    )},
    raw: true
});
    if (!destino) {
        req.flash('message', 'Conta destino não encontrada!')
        return req.session.save(() => res.redirect('/bank/transferir'))
    }

    if (Number(valor) > Number(origem.saldo)) {
        req.flash('message', 'Saldo insuficiente!')
        return req.session.save(() => res.redirect('/bank/transferir'))
    }

    // tira da origem
    await User.update(
        { saldo: Number(origem.saldo) - Number(valor) },
        { where: { id: origem.id } }
    )

    // adiciona ao destino
    await User.update(
        { saldo: Number(destino.saldo) + Number(valor) },
        { where: { id: destino.id } }
    )

    await Transaction.create({
        tipo: 'TRANSFERENCIA',
        valor,
        contaDestino: cpfDestino,
        UserId: origem.id
    })

    req.flash('message', 'Transferência enviada!')
    req.session.save(() => res.redirect('/bank/dashboard'))
}
// MEUS DADOS
static async meusDados(req, res) {
    const user = await User.findOne({
        where: { id: req.session.userid },
        raw: true
    })

    res.render("bank/meusdados", { conta: user })
}

static async meusDadosPost(req, res) {
    const { nome, email, celular } = req.body
    const userId = req.session.userid

    await User.update(
        { nome, email, celular },
        { where: { id: userId } }
    )

    req.flash("message", "Alterações salvas!")
    req.session.save(() => res.redirect("/bank/meus-dados"))
}
}
