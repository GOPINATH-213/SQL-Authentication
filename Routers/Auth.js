const express = require('express');
const userController = require('../UserController/User');
const Router = express.Router();
Router.post('/Register',userController.RegisterPage);
Router.post('/Login',userController.LoginPage);
Router.get('/Logout',userController.Logout);
module.exports = Router;