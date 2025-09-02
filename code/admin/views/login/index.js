const loginform = document.querySelector("#loginform");
const username = document.querySelector("#username");
const password = document.querySelector("#password");
const remember = document.querySelector("#exampleCheck1");
const err = document.querySelector("#err");

//上次账号的自动填充、记住账号
function init() {
    const rel = JSON.parse(localStorage.getItem("rel"));
    const tf = {

        "username": null,
        "password": null

    };

    function fd(func, tim) {
        
        let time = null;
        return () => {

            clearTimeout(time);
            time = setTimeout(

                func,
                tim

            )
        }
    }

    function i() {
        tf.username = username.value;
        tf.password = password.value;
        localStorage.setItem("rel", JSON.stringify(tf));
    }
    const fds = fd(i, 400)

    function inni() {
        if (rel != null) {
            tf.username = rel.username;
            tf.password = rel.password;
        } else {
            tf.username = null;
            tf.password = null;
        };
        if (tf.username != null) {
            username.value = tf.username || "";
            password.value = tf.password || "";
        }
    }
    function rem() {

        remember.addEventListener("DOMContentLoaded", function () {
            if (!remember.checked) {
                console.log(remember.checked);
                tf.username = null;
                tf.password = null;
                localStorage.setItem("rel", JSON.stringify(tf));
   
            }
        })


        remember.addEventListener("input", function () {
            //console.log(remember.checked); 
            if (remember.checked) {
                fds()

                username.addEventListener("input", function () {
                    if (remember.checked) {
                        fds()
                    }
                })

                password.addEventListener("input", function () {
                    if (remember.checked) {
                        fds()
                    }
                })
                //console.log(tf.username);

            }
            else{

                tf.username = null;
                tf.password = null;
                localStorage.setItem("rel", JSON.stringify(tf));

            }

        




        })
    }

    inni()
    rem()
}

init();




//网络请求
loginform.onsubmit = function (evt) {


    err.style.display = "none"
    evt.preventDefault();


    console.log(username.value, password.value);
    //get请求

    fetch(`http://localhost:3000/admins?username=${username.value}&password=${password.value}`)
        .then(function (response) {
            return response.json()
        }
        ).then(function (response) {
            console.log(response[0])
            if (response.length > 0) {

                localStorage.setItem("token", JSON.stringify({ ...response[0] }));

                location.href = "/code/admin/views/home/index.html"

            }
            else {
                console.log("失败");
                err.style.display = "block"
            }
        })

}





