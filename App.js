const express = require('express');
const path = require('path');
const roots = require('./Utils/Path');
const dotenv = require('dotenv');
const mysql = require('mysql');
const hbs = require('hbs');
const CookieParser = require('cookie-parser');
const app = express();
dotenv.config({
    path: './.env'
});
const db = mysql.createConnection({
    host: process.env.database_host,
    user: process.env.database_user,
    password: process.env.database_password,
    database: process.env.database
});
db.connect((err)=>{
    if(err){
        console.log(err);
    }
    else{
        console.log("Mysql is running");
    }
});
app.use(CookieParser());
app.use(express.urlencoded({extended:false}));
app.use(express.static(path.join(__dirname,'./Public')));
app.set('view engine','hbs');
const partials = path.join(__dirname,'./Views/partial');
hbs.registerPartials(partials);
app.use('/',require('./Routers/Pages'));
app.use('/Auth',require('./Routers/Auth'));


app.listen(1000, () => {
    console.log('Server is running');
});
