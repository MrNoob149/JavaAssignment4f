// Note: db functions are async and must be called with await from the controller
// How to handle errors in controller?
import promisePool from '../../utils/database.js';

const listAllCats = async () => {
    const [rows] = await promisePool.query('SELECT * FROM cat');
    console.log('rows', rows);
    return rows;
};

const findCatById = async (id) => {
    const [rows] = await promisePool.execute('SELECT * FROM cat WHERE cat_id = ?', [id]);
    return rows[0] ?? false;
};

const findCatsByUserId = async (userId) => {
    const [rows] = await promisePool.execute('SELECT * FROM cat WHERE owner = ?', [userId]);
    return rows;
};

const addCat = async (cat) => {
  const {cat_name, weight, owner, filename, birthdate} = cat;
  const sql = `INSERT INTO cat (cat_name, weight, owner, filename, birthdate)
               VALUES (?, ?, ?, ?, ?)`;
  const params = [cat_name, weight, owner, filename, birthdate];
    const rows = await promisePool.execute(sql, params);
    console.log('rows', rows);
     if (rows[0].affectedRows === 0) {
        return false;
     }
    return {cat_id: rows[0].insertId};
};

const modifyCat = async (cat, id, user) => {
  const fields = ['cat_name', 'weight', 'filename', 'birthdate'];
  const updates = Object.fromEntries(
    fields.filter((field) => cat[field] !== undefined)
      .map((field) => [field, cat[field]]),
  );
  if (Object.keys(updates).length === 0) {
    return false;
  }
  const sql = user.role === 'admin'
    ? promisePool.format('UPDATE cat SET ? WHERE cat_id = ?', [updates, id])
    : promisePool.format(
      'UPDATE cat SET ? WHERE cat_id = ? AND owner = ?',
      [updates, id, user.user_id],
    );
  const [result] = await promisePool.execute(sql);
  return result.affectedRows > 0;
};

const removeCat = async (id, user) => {
    const sql = user.role === 'admin'
      ? 'DELETE FROM cat WHERE cat_id = ?'
      : 'DELETE FROM cat WHERE cat_id = ? AND owner = ?';
    const params = user.role === 'admin' ? [id] : [id, user.user_id];
    const [result] = await promisePool.execute(sql, params);
    return result.affectedRows > 0;
};

export {
  listAllCats,
  findCatById,
  findCatsByUserId,
  addCat,
  modifyCat,
  removeCat,
};