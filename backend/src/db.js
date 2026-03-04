const path = require('path');
const { DataSource, EntitySchema } = require('typeorm');


const AppDataSource = new DataSource({
  type: 'sqljs',
  location: path.join(__dirname, '..', 'data', 'app.sqlite'),
  autoSave: true,
  synchronize: true,
  logging: false,
  entities: []
});

module.exports = {
  AppDataSource
};
