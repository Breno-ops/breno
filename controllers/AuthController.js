const User = require('../models/User')
const bcrypt = require('bcryptjs')

module.exports = class AuthController {

  static login(req, res) {
    res.render('auth/login')
  }

  static async loginPost(req, res) {
    const { email, senha } = req.body

    const user = await User.findOne({ where: { email } })

    if (!user) {
      req.flash('message', 'Conta não encontrada!')
      return res.render('auth/login')
    }

    const senhaMatch = bcrypt.compareSync(senha, user.senha)

    if (!senhaMatch) {
      req.flash('message', 'Senha inválida!')
      return res.render('auth/login')
    }

    req.session.userid = user.id
    req.flash('message', 'Login realizado com sucesso!')

    req.session.save(() => res.redirect('/dashboard'))
  }

  static register(req, res) {
    res.render('auth/register')
  }

  static async registerPost(req, res) {
    const { nome, email, cpf, celular, senha, confirmsenha } = req.body

    if (senha !== confirmsenha) {
      req.flash('message', 'As senhas não conferem!')
      return res.render('auth/register')
    }

    const cpfExists = await User.findOne({ where: { cpf } })
    if (cpfExists) {
      req.flash('message', 'CPF já cadastrado!')
      return res.render('auth/register')
    }

    const emailExists = await User.findOne({ where: { email } })
    if (emailExists) {
      req.flash('message', 'Email já cadastrado!')
      return res.render('auth/register')
    }

    const salt = bcrypt.genSaltSync(10)
    const hashed = bcrypt.hashSync(senha, salt)

    const user = await User.create({
      nome,
      email,
      cpf,
      celular,
      senha: hashed,
    })

    req.session.userid = user.id
    req.flash('message', 'Conta criada com sucesso!')
    req.session.save(() => res.redirect('/dashboard'))
  }

  static logout(req, res) {
    req.session.destroy()
    res.redirect('/login')
  }
}
