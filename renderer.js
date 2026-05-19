var mysql = require('mysql');

var connection = mysql.createConnection({
  host     : 'localhost',
  user     : 'root',
  password : "",
  database : 'apt'
});

document.getElementById('submitForm').addEventListener('click', async (e) => {

    var username = document.getElementById("username").value;
    var password = document.getElementById("password").value;

    if(username == undefined || username == "")
    {
        document.getElementById("username-error").innerHTML = "Username required";
        document.getElementById("username").classList.add("border-error");
    }
    else if(password == undefined || password == "")
    {
        document.getElementById("password-error").innerHTML = "Password required";
        document.getElementById("password").classList.add("border-error");
    }
    else{
    
    var sql = 'SELECT * FROM `Users`';

    connection.query(sql, function (error, results, fields) {
      if (error) console.log(error.code);
      else {
          if(results[0].Username == "Tejas" && results[0].Password == "Tejas@123" ){
            location.href="./dashboard.html"
          }
          else{
            document.getElementById("resultDiv").innerHTML = "Wrong credentials";
          }

          //document.getElementById("resultDiv").text(results[0].Username); //emp_name is column name in your database
      }
    });
    }
    e.preventDefault();
  });




