import {
  listAllCats,
  findCatById,
  findCatsByUserId,
  addCat,
  modifyCat,
  removeCat,
} from '../models/cat-model.js';

const getCat = async (req, res, next) => {
  try {
    const cats = await listAllCats();
    res.json(cats);
  } catch (error) {
    next(error);
  }
};

const getCatById = async (req, res, next) => {
  try {
    const cat = await findCatById(req.params.id);
    if (!cat) {
      return res.sendStatus(404);
    }
    res.json(cat);
  } catch (error) {
    next(error);
  }
};

const getCatsByUserId = async (req, res, next) => {
  try {
    const user = res.locals.user;
    if (user.role !== 'admin' && Number(user.user_id) !== Number(req.params.userId)) {
      return res.sendStatus(403);
    }
    const cats = await findCatsByUserId(req.params.userId);
    res.json(cats);
  } catch (error) {
    next(error);
  }
};

const postCat = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error('Invalid or missing file');
      error.status = 400;
      next(error);
  }
    const cat = {
      ...req.body,
      owner: res.locals.user.user_id,
      filename: req.file.filename,
    };
    const result = await addCat(newCat);
    if (result.error) {return next(new Error(result.error));}
    res.status(201).json({message: 'New media item added.', ...result});
  } catch (error) {
    next(error);
  }
};


const putCat = async (req, res, next) => {
  try {
    const user = res.locals.user;
    const updated = await modifyCat(req.body, req.params.id, user);
    if (updated) {
      return res.json({ message: 'Cat updated' });
    }
    const cat = await findCatById(req.params.id);
    if (!cat) {
      return res.sendStatus(404);
    }
    if (user.role !== 'admin' && Number(cat.owner) !== Number(user.user_id)) {
      return res.sendStatus(403);
    }
    res.json({ message: 'Cat unchanged' });
  } catch (error) {
    next(error);
  }
};

const deleteCat = async (req, res, next) => {
  try {
    const user = res.locals.user;
    const deleted = await removeCat(req.params.id, user);
    if (deleted) {
      return res.json({ message: 'Cat deleted' });
    }
    const cat = await findCatById(req.params.id);
    if (!cat) {
      return res.sendStatus(404);
    }
    res.sendStatus(403);
  } catch (error) {
    next(error);
  }
};

export { getCat, getCatById, postCat, putCat, deleteCat, getCatsByUserId };