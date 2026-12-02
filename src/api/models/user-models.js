import promisePool from '../../utils/database.js';

const listAllUsers = async () => {
  const [rows] = await promisePool.query(
    'SELECT user_id, name, username, email, role FROM wsk_users',
  );
  return rows;
};

const findUserById = async (id) => {
  const [rows] = await promisePool.execute(
    'SELECT user_id, name, username, email, role FROM wsk_users WHERE user_id = ?',
    [id],
  );
  return rows[0] ?? false;
};

const findUserByUsername = async (username) => {
  const [rows] = await promisePool.execute(
    'SELECT * FROM wsk_users WHERE username = ?',
    [username],
  );
  return rows[0] ?? false;
};

const addUser = async (user) => {
  const { name, username, email, password } = user;
  const [result] = await promisePool.execute(
    `INSERT INTO wsk_users (name, username, email, role, password)
     VALUES (?, ?, ?, 'user', ?)`,
    [name, username, email, password],
  );
  return { user_id: result.insertId };
};

const modifyUser = async (user, id, actor) => {
  const fields = ['name', 'username', 'email'];
  const updates = Object.fromEntries(
    fields.filter((field) => user[field] !== undefined)
      .map((field) => [field, user[field]]),
  );
  if (Object.keys(updates).length === 0) {
    return false;
  }

  const sql = actor.role === 'admin'
    ? promisePool.format('UPDATE wsk_users SET ? WHERE user_id = ?', [updates, id])
    : promisePool.format(
      'UPDATE wsk_users SET ? WHERE user_id = ? AND user_id = ?',
      [updates, id, actor.user_id],
    );
  const [result] = await promisePool.execute(sql);
  return result.affectedRows > 0;
};

const removeUser = async (id, actor) => {
  const sql = actor.role === 'admin'
    ? 'DELETE FROM wsk_users WHERE user_id = ?'
    : 'DELETE FROM wsk_users WHERE user_id = ? AND user_id = ?';
  const params = actor.role === 'admin' ? [id] : [id, actor.user_id];
  const [result] = await promisePool.execute(sql, params);
  return result.affectedRows > 0;
};

export {
  listAllUsers,
  findUserById,
  findUserByUsername,
  addUser,
  modifyUser,
  removeUser,
};