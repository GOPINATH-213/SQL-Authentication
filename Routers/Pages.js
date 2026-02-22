const express = require('express');
const userController = require('../UserController/User');
const Router = express.Router();

Router.get(['/','/Login'], (req, res) => {
    res.render("LoginPage");
});
Router.get('/Register', (req, res) => {
    res.render("RegisterPage");
});
Router.get('/Profile', userController.isLoggedin,(req, res) => {
    if(req.user){
        res.render("ProfilePage",{user:req.user});
    }
    else{
        res.redirect("/Login");
    }
});
Router.get('/Home',userController.isLoggedin, (req, res) => {
    //console.log(req.name);
    if(req.user){
        res.render("HomePage",{user:req.user});
    }
    else{
        res.redirect("/Login");
    }
});
module.exports = Router;