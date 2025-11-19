const express = require('express')
const { engine } = require('express-handlebars')
const session = require('express-session')
const flash = require('express-flash')
const path = require('path')

// Controllers
const TransactionController = require('./controllers/TransactionController')

// Models
const Transaction = require('./models/Transaction')
const User = require('./models/User')

// Rotas
const bankRoutes = require('./routes/bankRoutes')
const authRoutes = require('./routes/authRoutes')

// Conexão com o banco
const conn = require('./db/conn')

const app = express()

// 🧩 Configuração do Handlebars
app.engine(
  'handlebars',
  engine({
    helpers: {
      formatMoney(value) {
        if (!value || isNaN(value)) return '0,00'
        return Number(value).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      }
    }
  })
)

app.set('view engine', 'handlebars')
app.set('views', path.join(__dirname, 'views'))

// Middleware para receber dados do body
app.use(
  express.urlencoded({
    extended: true,
  })
)

app.use(express.json())

// ⚙️ Configuração de sessão — SEM fileStore (corrigido!)
app.use(
  session({
    name: 'session',
    secret: 'nosso_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 3600000,
      httpOnly: true,
    },
  })
)

// Flash messages
app.use(flash())
app.use((req, res, next) => {
  res.locals.messages = {
    message: req.flash('message'),
  }
  next()
})

// Pasta pública
app.use(express.static('public'))

// Middleware global (sessão disponível na view)
app.use((req, res, next) => {
  if (req.session.userid) {
    res.locals.session = req.session
  }
  next()
})

// ROTAS DO BANCO
app.use('/bank', bankRoutes)

// ROTAS DE AUTENTICAÇÃO
app.use('/', authRoutes)

// Página inicial
app.get('/', (req, res) => {
  if (req.session.userid) {
    return res.redirect('/bank/dashboard')
  } else {
    return res.redirect('/login')
  }
})

app.get('/dashboard', (req, res) => {
  return res.redirect('/bank/dashboard')
})

// Conexão com o banco e inicialização
conn
  .sync()
  .then(() => {
    app.listen(3000, () => {
      console.log('🔥 Servidor rodando em http://localhost:3000')
    })
  })
  .catch((err) => console.log('❌ Erro ao conectar ao banco:', err))
