const mysql = require('mysql');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {promisify} = require('util');
const db = mysql.createConnection({
    host: process.env.database_host,
    user: process.env.database_user,
    password: process.env.database_password,
    database: process.env.database
});
exports.LoginPage=async(req,res)=>{
    try {
        const {email,password} = req.body;
        //console.log(req.body);
        
        if(!email || !password){
            return res.status(400).render("LoginPage",
                { msg : "*Please enter your email and password",
                    msg_type:"error" });
        }
        db.query('select * from details where email=?',
            [email],async(error,result)=>{
                if(result.length <= 0){
                    return res.status(401).render("LoginPage",
                        { msg : "*Please enter your correct email ",
                            msg_type:"error" });
                }
                else if(!(await bcrypt.compare(password,result[0].password))){
                    return res.status(401).render("LoginPage",
                        { msg : "*Please enter your correct password",
                            msg_type:"error" });
                }
                else{
                   const ID = result[0].ID;
                   const token = jwt.sign({ ID:ID },process.env.jwt_secret,{
                    expiresIn:process.env.jwt_expires_in
                   });
                   //console.log("Token is :"+token);
                   const CookieOption = {expires: new Date(
                    Date.now()+
                    process.env.jwt_cookie_expires*24*60*60*1000),
                    httpOnly:true
                   };
                   res.cookie("Gopi",token,CookieOption);
                   res.status(200).redirect("/Home");
                }
            
                
            }
        )
} 
catch (error) {
    if(error){
    console.log(error);
}
}
};
exports.RegisterPage=async(req,res)=>{
    //console.log(req.body);
    const {name,email,password,confirm_password} = req.body;
    db.query('Select email from details where email=?',
        [email],
        async(error,result)=>{
        if(error){
            console.log(error);
            
        }
        if(result.length > 0){
            return res.render("RegisterPage",{ msg : "*E-mail is already taken",msg_type:"error" });
        }
        if(password !== confirm_password){
            return res.render("RegisterPage",{ msg : "*Password is not match",msg_type:"error" });
        }
        let hashedPassword =await bcrypt.hash(password,8);
        //console.log(hashedPassword);
        db.query('insert into details set?',
            {name:name,email:email,password:hashedPassword},
            (error,result)=>{
                if(error){
                    console.log(error);
                    
                }else{
                    return res.render('RegisterPage',{msg:"*User registeration successfully",msg_type:"good"});

                }
            }

        );
    });
    
}
exports.isLoggedin = async (req,res,next)=>{
    //req.name = "Check Login";
    //console.log(req.cookies);
    if(req.cookies.Gopi){
        try{
const decoder = await promisify(jwt.verify)(
    req.cookies.Gopi,
    process.env.jwt_secret
);
//console.log(decoder);
db.query("select * from details where ID=?",[decoder.ID],(error,result)=>{
    //console.log(result);
    if(!result){
        return next();
    }
    req.user = result[0];
    return next();
    
});
        }
        catch(error){
           console.log(error);
           return next();
           
        }
}
else{
        next();
    }
    
};
exports.Logout = async (req,res)=>{
    res.cookie("Gopi","Logout",{
        expires:new Date(Date.now()+2*1000),
        httpOnly:true
    });
    res.status(200).redirect("/");
}