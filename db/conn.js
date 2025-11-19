const { Sequelize} = require('sequelize')

const sequelize = new Sequelize('pensamentos', 'root', 'Vaiflamengo1981!', {
  host: 'localhost',
  dialect: 'mysql'
});

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectamos com sucesso ao banco de dados!');
  } catch (err) {
    console.error('❌ Erro ao conectar com o banco:', err);
  }
}

testConnection();

module.exports = sequelize;