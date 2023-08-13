const knex = require('knex')({
    client: 'pg',
    connection: require('./pg_connection'),
    pool: {
        min: 1,
        max: 20
    }
});


module.exports = {
    knex: knex
};