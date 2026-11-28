var express = require("express");
var server = express();
require('dotenv').config();

var path_lib = require("path");
var fs = require("fs");
var uploadDir = path_lib.join(__dirname, "Upload-Pic");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);


server.listen(5000, function () {
    console.log("Server Started");
})


server.get("/hello", function (req, resp) {
    resp.send("hi")
})

server.use(express.static("frontend"));
server.get("/", function (req, resp) {
    let path = __dirname + "/frontend" + "/index.html"
    resp.sendFile(path)
})

server.use(express.urlencoded(true));

var mysql = require("mysql2")

let url = process.env.MYSQL_URL
let mysqlCon = mysql.createConnection(url);
mysqlCon.connect(function (err) {
    if (err == null)
        console.log("MySql Connected")
    else
        console.log(err);
})

server.get("/signup-process", function (req, resp) {
    let email = req.query.email;
    let pwd = req.query.pwd;
    let user = req.query.user;
    let type = req.query.type
    // let date= req.query.date;

    console.log(email);
    mysqlCon.query("select * from LoginInfo where email=?", [email], function (err, resultT) {
        if (resultT.length != 0)
            resp.send("Email Already Exists, Please Continue To Login");

        else {
            mysqlCon.query("insert into LoginInfo values(?,?,?,?,1,current_date())", [email, user, pwd, type], function (err) {
                if (err == null)
                    resp.send("SignUp Successfull, Please Reload the Page");
                else
                    resp.send("SignUp Failed")
            })
        }
    })
})

server.get("/login-process", function (req, resp) {
    let email = req.query.emailLogin;
    let user = req.query.userLogin;
    let pwd = req.query.pwdLogin;

    mysqlCon.query("select * from LoginInfo where email=?", [email], function (err, Result) {

        if (Result.length == 0)
            resp.send("No User Found, Please Continue To SignUp");
        if (err == null) {
            if (Result[0].stataus != 0) {
                let chkUser = Result[0].username;
                let chkPwd = Result[0].PWD;
                if (user == chkUser && pwd == chkPwd)
                    resp.send(Result[0].Type)
                
                else
                    resp.send("Wrong Credentials")
            }
            else {
                resp.send("User Blocked");
            }
        }
        else
            resp.send("DataBase Error");
    })
})

var fileuploader = require("express-fileupload"); //imppppppp for file upload
server.use(fileuploader());

var cloudinary = require("cloudinary").v2;
 console.log("reached"); 

let r = 1, i = 100;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUD_APII,
    api_secret: process.env.CLOUD_SECRET
    // Click 'View API Keys' above to copy your API secret
});


server.get("/donor-profile", function (req, resp) {
    let path = __dirname + "/frontend" + "/donor-profile.html"
    resp.sendFile(path);
})

server.post("/submit-donor-record", async function (req, resp) {
  try {
    let email = req.body.txtEmail;
    let name = req.body.txtName;
    let mobile = req.body.txtNumber;
    let address = req.body.txtAddress;
    let city = req.body.txtCity;

    if (req.files == null) {
        resp.send('<h1 style="text-align:center;">Image Not Uploaded</h1>')
    }

    else {
        let path = uploadDir + "/" + r + ".png"
        let path2 = uploadDir + "/" + i + ".png"
        await req.files.imgAadhar.mv(path);
        await req.files.imgProfilepic.mv(path2)
        r++;
        i++;

        await cloudinary.uploader.upload(path).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-Aadhar")
            console.log(myUrl);
        })
        await cloudinary.uploader.upload(path2).then(function (picUrlResult2) {
            myUrl2 = picUrlResult2.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-ProfilePic")
            console.log(myUrl2);
        })

        mysqlCon.query("insert into dprofiles values(?,?,?,?,?,?,?,1)", [email, name, mobile, address, city, myUrl, myUrl2], function (err) {

            if (err == null) {
                resp.sendFile(path332)
            }
            else {
                resp.send(err);
            }

        })
    }
  } catch (err) {
    console.error(err);
    resp.status(500).send("Upload failed: " + err.message);
  }
})

server.get("/get-data", function (req, resp) {
    let email = req.query.emailidkuch;

    console.log("io")

    mysqlCon.query("select * from dprofiles where email=?", [email], function (err, result) {
        if (err == null) {
            if (result.length != 0) {
                console.log("Sending Result")
                resp.send(result)
                console.log(result)
            }
            else if (result.length == 0) {
                resp.send("User Doesnt Exist");
            }
        }
        else {
            resp.send("DataBase Error, Pls Try Again");
            console.log(err)
        }


    })
})




server.post("/update-donor-record", async function (req, resp) {
  try {
    let email = req.body.txtEmail;
    let name = req.body.txtName;
    let mobile = req.body.txtNumber;
    let address = req.body.txtAddress;
    let city = req.body.txtCity;

    mysqlCon.query("select * from dprofiles where email=?", [email], async function (err, resultT) {
        if (err == null) {
            if (resultT.length != '0') {
                console.log("Procceding")
                if (req.files == null) {

                    let url1 = req.body.UrlAadhar;
                    let url2 = req.body.UrlProfilePic;
                    console.log(url1 + url2)

                    mysqlCon.query("update dprofiles set name=?,mobile=?,address=?,city=?,acardpath=?,profilepath=? where email=?", [name, mobile, address, city, url1, url2, email], function (err) {

                        if (err == null) {
                            resp.sendFile(path332);
                        }
                        else {
                            resp.send(err);
                        }

                    })
                }

                else {
                    let path = uploadDir + "/" + r + ".png"
                    let path2 = uploadDir + "/" + i + ".png"
                    await req.files.imgAadhar.mv(path);
                    await req.files.imgProfilepic.mv(path2)
                    r++;
                    i++;

                    await cloudinary.uploader.upload(path).then(function (picUrlResult) {
                        myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
                        console.log("Ran Successfully-Aadhar")
                        console.log(myUrl);
                    })
                    await cloudinary.uploader.upload(path2).then(function (picUrlResult2) {
                        myUrl2 = picUrlResult2.url;   //will give u the url of ur pic on cloudinary server
                        console.log("Ran Successfully-ProfilePic")
                        console.log(myUrl2);
                    })

                    mysqlCon.query("update dprofiles set name=?,mobile=?,address=?,city=?,acardpath=?,profilepath=? where email=?", [name, mobile, address, city, myUrl, myUrl2, email], function (err) {

                        if (err == null) {
                            resp.sendFile(path332);
                        }
                        else {
                            resp.send(err);
                        }
                    })
                }
            }
            else if (resultT.length == 0) {
                resp.send("User Doesnt Exist");
            }
        }
        else if (err != null)
            resp.send("DataBase Error, Pls Try Again");


    })
  } catch (err) {
    console.error(err);
    resp.status(500).send("Update failed: " + err.message);
  }
})

server.get("/avail-medicine", function (req, resp) {
    let path = __dirname + "/frontend" + "/availmed.html"
    resp.sendFile(path);
})

server.post("/submit-avail-medicine", async function (req, resp) {
  try {
    let email = req.body.txtEmail;
    let name = req.body.txtMedName;
    let ExpDate = req.body.txtExpDate;
    let Company = req.body.txtCompany;
    let Packaging = req.body.txtPackaging;
    let Qty = req.body.txtQty;
    let Info = req.body.txtInfo;

    if (req.files == null) {
        resp.send('<h1 style="text-align:center;">Image Not Uploaded</h1>')
    }

    else {
        let path = uploadDir + "/" + r + ".png"
        await req.files.pic1.mv(path);

        await cloudinary.uploader.upload(path).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-Aadhar")
            console.log(myUrl);
        })

        mysqlCon.query("insert into medicines values(null,?,?,?,?,?,?,?,?)", [email, name, ExpDate, Company, Packaging, Qty, Info, myUrl], function (err) {

            if (err == null) {
                resp.sendFile(path332);
            }
            else {
                resp.send(err);
            }

        })
    }
  } catch (err) {
    console.error(err);
    resp.status(500).send("Upload failed: " + err.message);
  }
})



let a = 1000, b = 2000

server.post("/Avail-Equipment-Process", async function (req, resp) {
  try {
    let Amount = ""
    let email = req.body.txtEmail;
    let MedEqp = req.body.txtMedType;
    let Condition = req.body.txtCondition;
    let Type = req.body.RadBtn;
    let Info = req.body.txtInfo;
    console.log(req.body.txtAmount)

    if (req.body.txtAmount == "") {
        Amount = "0"
    }

    else {
        Amount = req.body.txtAmount;
    }



    if (req.files == null) {
        resp.send('<h1 style="text-align:center;">Image Not Uploaded</h1>')
    }

    else {
        let path = uploadDir + "/" + a + ".png"
        let path2 = uploadDir + "/" + b + ".png"
        await req.files.pic1.mv(path);
        await req.files.pic2.mv(path2);
        a++;
        b++;

        await cloudinary.uploader.upload(path).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-pic1")
            console.log(myUrl);
        })
        await cloudinary.uploader.upload(path2).then(function (picUrlResult2) {
            myUrl2 = picUrlResult2.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-pic2")
            console.log(myUrl2);
        })

        mysqlCon.query("insert into equipment values(null,?,?,?,?,?,?,?,?)", [email, MedEqp, Condition, Type, Amount, myUrl, myUrl2, Info], function (err) {

            if (err == null) {
                resp.sendFile(path332);
            }
            else {
                resp.send(err);
            }

        })
    }
  } catch (err) {
    console.error(err);
    resp.status(500).send("Upload failed: " + err.message);
  }
})


server.get("/Avail-Equipment", function (req, resp) {
    let path = __dirname + "/frontend" + "/avail-eqp.html"
    resp.sendFile(path);
})
let path332 = __dirname + "/frontend" + "/Post-Process.html"



server.get("/Admin-Donor", function (req, resp) {
    let path = __dirname + "/frontend" + "/admin-donor-dash.html"
    resp.sendFile(path);
})


server.get("/Get-Donor-Data", function (req, resp) {

    mysqlCon.query("select * from dprofiles", function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Get-User-Data", function (req, resp) {

    mysqlCon.query("select * from LoginInfo", function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/Do-Delete-Donor", function (req, resp) {

    let email = req.query.emailid;

    mysqlCon.query("Delete from dprofiles where email=?", [email], function (err, result) {

        if (err == null) {
            resp.send(result)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/Get-Avail-Med-Data", function (req, resp) {

    mysqlCon.query("select * from medicines", function (err, respond) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Get-Avail-Eqp-Data", function (req, resp) {

    mysqlCon.query("select * from equipment", function (err, respond) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Admin-Avail-Med", function (req, resp) {
    let path = __dirname + "/frontend" + "/admin-avail-med-dash.html"
    resp.sendFile(path);
})


server.get("/do-delete-avail-med", function (req, resp) {

    let rid = req.query.rid;

    mysqlCon.query("Delete from medicines where rid=?", [rid], function (err, result) {

        if (err == null) {
            resp.send(result)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Admin-Avail-Eqp", function (req, resp) {
    let path = __dirname + "/frontend" + "/admin-user-dash.html"
    resp.sendFile(path);
})






server.get("/Admin", function (req, resp) {
    let path = __dirname + "/frontend" + "/Admin.html"
    resp.sendFile(path);
})



server.get("/do-delete-avail-eqp", function (req, resp) {

    let rid = req.query.rid;

    mysqlCon.query("Delete from equipment where rid=?", [rid], function (err, result) {

        if (err == null) {
            resp.send(result)
        }
        else {
            resp.send(err);
        }

    })
})




server.get("/Block-Donor", function (req, resp) {

    let email = req.query.emailid;

    mysqlCon.query("update LoginInfo set stataus=? where email=?", ['0', email], function (err, result) {

        if (err == null) {
            resp.send(result)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Unblock-Donor", function (req, resp) {

    let email = req.query.emailid;

    mysqlCon.query("update LoginInfo set stataus=? where email=?", ['1', email], function (err, result) {

        if (err == null) {
            resp.send(result)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/donor-dashboard", function (req, resp) {
    let path = __dirname + "/frontend" + "/donor-dashboard.html"
    resp.sendFile(path);
})


server.get("/User-Med-Data", function (req, resp) {

    let email = req.query.emailid;

    mysqlCon.query("select rid,medname,expdate,packaging,Qty from medicines where email=?", [email], function (err, respond) {

        if (err != null) {
            resp.send("Server Error, Please Try Again")
            return;
        }

        if (respond.length == 0) {
            resp.send("User Doesnt Exist")
            return;
        }

        resp.send(respond)

    })

})


server.get("/deletemed", function (req, resp) {

    let rid = req.query.rid;

    mysqlCon.query("Delete from medicines where rid=?", [rid], function (err, result) {

        if (err == null) {
            resp.send("Unlisted Successfully")
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/deleteeqp", function (req, resp) {

    let rid = req.query.rid;

    mysqlCon.query("Delete from equipment where rid=?", [rid], function (err, result) {

        if (err == null) {
            resp.send("Unlisted Successfully")
        }
        else {
            resp.send(err);
        }

    })
})




server.get("/User-Eqp-Data", function (req, resp) {

    let email = req.query.email;

    mysqlCon.query("select rid,equipment,condiition,type,amount,pic1url from equipment where email=?", [email], function (err, respond) {

        if (err != null) {
            resp.send("Server Error, Please Try Again")
            return;
        }

        if (respond.length == 0) {
            resp.send("User Doesnt Exist")
            return;
        }

        resp.send(respond)

    })

})


server.get("/update-pwd", function (req, resp) {

    let email = req.query.email;
    let oldpwd = req.query.pwd;
    let newpwd = req.query.pwd2;

    console.log(email + oldpwd + newpwd)

    mysqlCon.query("select PWD from LoginInfo where email=?", [email], function (err, respond) {

        if (err != null) {
            resp.send("Server Error, Please Try Again")
            return;
        }

        if (respond.length == 0) {
            resp.send("User Doesnt Exist")
            return;
        }
        let CurrentPassword = respond[0].PWD
        console.log(CurrentPassword)
        console.log(oldpwd)


        if (CurrentPassword != oldpwd) {
            resp.send("Password Incorrect");
            return;
        }

        //Pwd occupied



        mysqlCon.query("update LoginInfo set PWD=? where email=?", [newpwd, email], function (err, result) {

            if (err != null) {
                resp.send("Database Error, Please Try Again")
                return;
            }

            resp.send("Password Updated")

        })
    })
})

server.get("/Admin-Show-One-Med", function (req, resp) {

    let rid = req.query.rid;

    mysqlCon.query("select * from medicines where rid=?", [rid], function (err, respond) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/find-med", function (req, resp) {
    let path = __dirname + "/frontend" + "/FindMed.html"
    resp.sendFile(path);
})


server.get("/Get-Donor-City", function (req, resp) {

    mysqlCon.query("SELECT DISTINCT d.city FROM dprofiles d INNER JOIN medicines m ON m.email = d.email", function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Get-Med-From-City", function (req, resp) {

    let city = req.query.city;

    mysqlCon.query("SELECT m.email,m.medname,m.expdate,m.company,m.packaging,m.Qty,m.picpath FROM medicines m INNER JOIN dprofiles d ON m.email = d.email WHERE d.city = ?; ", [city], function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })

})

server.get("/Find-MedByName", function (req, resp) {

    let medname = req.query.name;

    mysqlCon.query("SELECT  * from medicines WHERE medname = ? ", [medname], function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Donor-Details", function (req, resp) {

    let email = req.query.name;

    mysqlCon.query("SELECT  * from dprofiles WHERE email = ? ", [email], function (data, err) {

        if (err == null) {
            resp.send(data)
            console.log(data)
            console.log("Data Gone")
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Get-Med-Names", function (req, resp) {

    let city = req.query.city

    mysqlCon.query("SELECT DISTINCT m.medname FROM medicines m INNER JOIN dprofiles d ON m.email = d.email WHERE d.city = ?; ", [city], function (data, err) {

        if (err == null) {
            resp.send(data)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Get-Donor-City-eqp", function (req, resp) {

    mysqlCon.query("SELECT DISTINCT d.city FROM dprofiles d INNER JOIN equipment e ON e.email = d.email", function (respond, err) {

        if (err == null) {
            resp.send(respond)
            console.log(respond);
        }
        else {
            resp.send(err);
        }

    })
})





server.get("/find-eqp", function (req, resp) {
    let path = __dirname + "/frontend" + "/Equipment-FInder.html"
    resp.sendFile(path);
})


server.get("/Get-Eqp-From-City", function (req, resp) {

    let city = req.query.city;

    mysqlCon.query("SELECT m.email,m.equipment,m.condiition,m.type,m.amount,m.pic1url,m.pic2url FROM equipment m INNER JOIN dprofiles d ON m.email = d.email WHERE d.city = ?; ", [city], function (respond, err) {

        if (err == null) {
            resp.send(respond)
        }
        else {
            resp.send(err);
        }

    })

})

server.get("/Get-Eqp-Names", function (req, resp) {

    let city = req.query.city

    mysqlCon.query("SELECT DISTINCT m.equipment FROM equipment m INNER JOIN dprofiles d ON m.email = d.email WHERE d.city = ?; ", [city], function (data, err) {

        if (err == null) {
            resp.send(data)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/Find-EqpByName", function (req, resp) {

    let medname = req.query.name;
    let type = req.query.type;
    // console.log(medname + type)

    mysqlCon.query("SELECT  * from equipment WHERE equipment = ? AND type=?", [medname, type], function (respond, err) {

        if (err == null) {
            resp.send(respond)
            // console.log(respond)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/ngo-registration", function (req, resp) {
    let path = __dirname + "/frontend" + "/Ngo-Reg.html"
    resp.sendFile(path);
})

server.post("/ngo-register-process", async function (req, resp) {
  try {
    let email = req.body.txtEmail;
    let NgoName = req.body.txtName;
    let Office = req.body.txtOffice;
    let City = req.body.txtCity;
    let Website = req.body.txtWebsite;
    let Number = req.body.txtNumber;
    let Since = req.body.txtSince;
    let Person = req.body.txtPerson;
    let Profile = req.body.txtProfile;
    let RegistrationNumber = req.body.txtRegNumber;

    if (req.files == null) {
        resp.send('<h1 style="text-align:center;">Image Not Uploaded</h1>')
    }

    else {
        let path = uploadDir + "/" + a + ".png"
        await req.files.pic1.mv(path);

        await cloudinary.uploader.upload(path).then(function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-pic1")
            console.log(myUrl);
        })

        mysqlCon.query("insert into ngo values(?,?,?,?,?,?,?,?,?,?,?)", [email, NgoName, Office, City, Website, Number, Since, Person, Profile, RegistrationNumber, myUrl], function (err) {

            if (err == null) {
                resp.sendFile(path332);
            }
            else {
                resp.send(err);
            }

        })
    }
  } catch (err) {
    console.error(err);
    resp.status(500).send("Upload failed: " + err.message);
  }
})

server.get("/Get-Ngo-City", function (req, resp) {

    mysqlCon.query("SELECT  DISTINCT city from ngo", function (respond, err) {

        if (err == null) {
            resp.send(respond)
            // console.log(respond)
        }
        else {
            resp.send(err);
        }

    })
})


server.get("/ngo-finder", function (req, resp) {
    let path = __dirname + "/frontend" + "/Ngo-Finder.html"
    resp.sendFile(path);
})


server.get("/Get-Ngo-Data", function (req, resp) {

    let city = req.query.city

    mysqlCon.query("SELECT * from ngo where city=?", [city], function (data, err) {

        if (err == null) {
            resp.send(data)
        }
        else {
            resp.send(err);
        }

    })
})

server.get("/Ngo-Details", function (req, resp) {

    let email = req.query.name;

    mysqlCon.query("SELECT  * from ngo WHERE email = ? ", [email], function (data, err) {

        if (err == null) {
            resp.send(data)
            console.log(data)
            console.log("Data Gone")
        }
        else {
            resp.send(err);
        }

    })
})

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.ggapi });

async function CallAi(imgurl, myprompt) {

    const imageResp = await fetch(imgurl).then((response) =>
        response.arrayBuffer()
    );
    const base64Image = Buffer.from(imageResp).toString("base64");


    const result = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: [
            myprompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: "image/jpeg",
                },
            },
        ],

        config: {
            responseMimeType: "application/json",
        },
    });


    console.log("Raw Response:", result.text);

    const jsonData = JSON.parse(result.text);
    return jsonData;
}


server.get("/Needy-Profile", function (req, resp) {
    let path = __dirname + "/frontend" + "/Needy-Profile.html"
    resp.sendFile(path);
})



server.post("/Needy-Profile-Process", async function (req, resp) {
  try {
    let email = req.body.txtEmail;
    let mobile = req.body.txtMobile;

    let frontdata;
    let backdata;

    if (!req.files || !req.files.front_aadhar || !req.files.back_aadhar) {
        resp.send('<h1 style="text-align:center;">Image Not Uploaded</h1>')
    }

    else {
        let path = uploadDir + "/" + "1st Image Of" + email + ".png"
        let path2 = uploadDir + "/" + "2nd Image Of" + email + ".png"

        await req.files.front_aadhar.mv(path);
        await req.files.back_aadhar.mv(path2);

        await cloudinary.uploader.upload(path).then(async function (picUrlResult) {
            myUrl = picUrlResult.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-pic1")
            console.log(myUrl);
            frontdata = await CallAi(myUrl, "Read the text on picture and tell all the information in adhaar card and give output STRICTLY in JSON format {adhaar_number:'', name:'', gender:'', dob: ''}.Make The Type of Dob date and if a information is not present fill the value as 'Information Not Clear'. Dont give output as string. Dont Give Any other property in Json other then the ones given in the prompt")
        })


        await cloudinary.uploader.upload(path2).then(async function (picUrlResult2) {
            myUrl2 = picUrlResult2.url;   //will give u the url of ur pic on cloudinary server
            console.log("Ran Successfully-pic1")
            console.log(myUrl2);

            backdata = await CallAi(myUrl2, "Read the text on picture and tell all the information in adhaar card and give output STRICTLY in JSON format {address:'', city:'', state:''}.Make The Type of Dob date and if a information is not present fill the value as 'Information Not Clear'. Dont give output as string. Dont Give Any other property in Json other then the ones given in the prompt")


        })

        if (frontdata.adhaar_number == "Information Not Clear" || frontdata.name == "Information Not Clear" || frontdata.gender == "Information Not Clear" || frontdata.dob == "Information Not Clear" || backdata.address == "Information Not Clear" || backdata.city == "Information Not Clear" || backdata.state == "Information Not Clear") {
            resp.send("Aadhar Card Not Clear, Please Take And Upload A New Photo");
            console.log("Blur")
            return;
        }

        mysqlCon.query("insert into needy values(?,?,?,?,?,?,?,?,?,?,?)", [email, mobile, frontdata.name, backdata.city, backdata.state, frontdata.adhaar_number, backdata.address, frontdata.gender, frontdata.dob, myUrl, myUrl2,], function (err) {

            if (err == null) {
                resp.sendFile(path332);
            }
            else {
                resp.send(err);
                console.log(err);
            }

        })


    }
  } catch (err) {
    console.error(err);
    resp.status(500).send("Upload failed: " + err.message);
  }
})


server.get("/Needy-Dashboard", function (req, resp) {
    let path = __dirname + "/frontend" + "/Needy-Dashboard.html"
    resp.sendFile(path);
})


server.get("/NGO-Dashboard", function (req, resp) {
    let path = __dirname + "/frontend" + "/Ngo-Dashboard.html"
    resp.sendFile(path);
})

server.post("/Submit-message", async function (req, resp) {
   
    let email = req.body.txtEmailMsg;
    let name = req.body.txtNameMsg;
    let type=req.body.txtSelectMsg;
    let msg=req.body.txtMsg;


        mysqlCon.query("insert into message values(null,?,?,?,?,current_date())", [email, name, type, msg,], function (err) {

            if (err == null) {
                resp.sendFile(path332);
            }
            else {
                resp.send(err);
            }

        })
    

})