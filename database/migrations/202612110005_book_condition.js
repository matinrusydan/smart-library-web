exports.up = async function (knex) {
  await knex.schema.alterTable("books", (t) => {
    t.integer("stock_damaged").notNullable().defaultTo(0);
    t.integer("stock_lost").notNullable().defaultTo(0);
  });
  await knex.raw("ALTER TABLE books ADD CONSTRAINT books_condition_valid CHECK (stock_damaged >= 0 AND stock_lost >= 0 AND stock_available + stock_damaged + stock_lost <= stock_total)");
};

exports.down = async function (knex) {
  await knex.raw("ALTER TABLE books DROP CONSTRAINT IF EXISTS books_condition_valid");
  await knex.schema.alterTable("books", (t) => {
    t.dropColumn("stock_damaged");
    t.dropColumn("stock_lost");
  });
};
