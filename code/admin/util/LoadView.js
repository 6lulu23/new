let globalElements = null; // 全局变量，存储唯一的元素引用


function rendertop() {//顶部导航栏信息加载逻辑
    const imgs = document.querySelector("#top-photo")
    const currentUsernames = document.querySelector("#currentUsername")
    const exit = document.querySelector("#exit")
    const token = JSON.parse(localStorage.getItem("token"));
    currentUsernames.innerHTML = token.username;
    imgs.src = token.photo;
    imgs.style = "font-size: 14px;"
    exit.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "/code/admin/views/login/index.html";
    })
}


async function color(data) {//点击颜色
    if (globalElements) {
        const { adduser, userslist, createnew, newslist, home } = globalElements
        adduser.style.color = "rgb(33, 37, 41)"
        userslist.style.color = "rgb(33, 37, 41)"
        home.style.color = "rgb(33, 37, 41)"
        createnew.style.color = "rgb(33, 37, 41)"
        newslist.style.color = "rgb(33, 37, 41)"
        if (data) {
            data.style.color = "rgb(10, 88, 202)"
        }

    }
}


async function homer() {//首页内容部分

    const usermassage = JSON.parse(localStorage.getItem("token"))
    const headimg = usermassage.photo
    const name = usermassage.username
    const introduction = usermassage.introduction || '"这个人有点懒"'
    document.querySelector(".userproflie").innerHTML = `<div>
            <div class"img">
            <img src="${headimg}" alt="无信息">
            </div>
            <div class="massage">
                <div>${name}</div>
                <div><pre>${introduction}</pre></div>
            </div>
        </div>`



    async function analyze() {
        const res = await fetch(`http://localhost:3000/users?author=${name}`

        ).then(response => response.json())
        console.log(res)

        let n = 0
        let l = 0
        let h = 0

        for (let index = 0; index < res.length; index++) {
            if (res[index].gory == "典型案例") {
                n = n + 1
            }
            else if (res[index].gory == "最新动态") {
                l = l + 1
            }
            else if (res[index].gory == "通知公告") {
                h = h + 1
            }

        }
        console.log(n, l, h);

        const list = []

        list.push({ value: n, name: "典型案例" }, { value: l, name: "最新动态" }, { value: h, name: "通知公告" })
        return list
    }

    const yeslist = await analyze()





    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('main'));

    // 指定图表的配置项和数据
    var option = {
        title: {
            text: '当前用户发布的新闻',
            subtext: '不同类别占比',
            left: 'center'
        },
        tooltip: {
            trigger: 'item'
        },
        legend: {
            orient: 'vertical',
            left: '0%',
            top: "0%"
        },
        series: [
            {
                name: '图例',
                type: 'pie',
                radius: '50%',
                data: yeslist,

                label: {
                    show: true,  // 显示标签
                    // 自定义标签内容：名称 + 数值
                    formatter: '{b}: {c}例'
                    // {b} = 名称，{c} = 数值，{d} = 百分比（如果需要百分比可加 {d}%）
                },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };
    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);



}

async function creatuser() {//创建用户部分
    let photo = "";
    photofile.addEventListener("change", (e) => {
        const reader = new FileReader();

        reader.readAsDataURL(e.target.files[0])

        reader.addEventListener("load", (e) => {
            photo = e.target.result;
        })

    })
    loginform.addEventListener("submit", async (e) => {
        e.preventDefault();
        console.log(username.value);
        console.log(password.value);
        const roles = document.querySelector('input[name="flexRadioDefault"]:checked').value;
        console.log(roles);
        console.log(introduction.value);
        console.log(photo)
        const response = await fetch(`http://localhost:3000/admins?username=${username.value}`);
        const isname = await response.json();

        // 使用 some 方法检查是否存在匹配的用户名
        const ishave = isname.some(isname => isname.username === username.value);

        if (ishave) {
            alert("该用户已存在");
        } else {
            await fetch("http://localhost:3000/admins", {
                method: "post",
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify({
                    username: username.value,
                    password: password.value,
                    role: roles,
                    introduction: introduction.value,
                    photo
                })
            }).then(res => res.json())

            window.location.hash = "userslist"
            // location.href = "/code/admin/views/home/index.html?#userslist"

        }



    })

}




async function userlists() {
    const lists = document.querySelector("#lists");
    const list = await fetch("http://localhost:3000/admins").then(res => res.json())
    lists.innerHTML = list.map(item => `
                <tr>
                    <td ><div style ="display:flex ;align-items: center; height:66.8px; height:50px; border-radius:50%" >${item.username}</div></td>
                    <td >
                    <img src= "${item.photo}"  style ="width:50px; height:50px; border-radius:50%">
                    </td>
                    <td>
                    <div style ="display:flex   height:50px; border-radius:50%">
                    <button type="button" class="btn btn-primary btn-sm edit" ${item.default ? "disabled" : ""} data-id="${item.id}">编辑</button>
                    <button type="button" class="btn btn-danger btn-sm  del" ${item.default ? "disabled" : ""} data-id="${item.id}">删除</button>
                    </div>
                    </td>
                </tr>
        `).join("")

    // 使用一个变量来保存当前的事件处理器引用
    let currentSave = null;
    let currentPhoto = null;

    lists.addEventListener("click", (e) => {
        const editModal = new bootstrap.Modal(document.getElementById('editmodal'))
        const delModal = new bootstrap.Modal(document.getElementById('delmodal'))
        let updataid = "";
        updataid = e.target.dataset.id

        if (e.target.className.includes("edit")) {
            //说明点击到了编辑按钮
            editModal.toggle()
            let photodata = "";
            //点击了就要打开模态框
            const { username, password, role, introduction, photo } = list.filter(item => item.id == updataid)[0]
            document.querySelector("#username").value = username
            document.querySelector("#password").value = password
            if (role == "admin") {
                document.querySelector('input[name="flexRadioDefault"][value="admin"]').checked = true
            } else if (role == "user") {
                document.querySelector('input[name="flexRadioDefault"][value="user"]').checked = true
            }

            document.querySelector("#introduction").value = introduction
            if (!document.querySelector("#introduction").value) {
                document.querySelector("#introduction").value = '"你之前这里没有痕迹"'
            }
            photodata = photo

            // 移除之前的 photofile 事件监听器（如果存在）
            const photofile = document.querySelector("#photofile");
            if (currentPhoto) {
                photofile.removeEventListener("change", currentPhoto);
            }

            // 定义新的 photofile 事件处理器
            currentPhoto = (e) => {
                const reader = new FileReader();
                reader.readAsDataURL(e.target.files[0])
                reader.addEventListener("load", (e) => {
                    photodata = e.target.result;
                })
            };

            // 添加新的 photofile 事件监听器
            photofile.addEventListener("change", currentPhoto);

            // 移除之前的 save 事件监听器（如果存在）
            const saveButton = document.querySelector("#save");
            if (currentSave) {
                saveButton.removeEventListener("click", currentSave);
            }


            // 定义新的 save 事件处理器
            currentSave = async (e) => {
                console.log(updataid);
                await fetch(`http://localhost:3000/admins/${updataid}`, {
                    method: "PATCH",
                    headers: {
                        "content-type": "application/json"
                    },
                    body: JSON.stringify({
                        username: document.querySelector("#username").value,
                        password: document.querySelector("#password").value,
                        role: document.querySelector('input[name="flexRadioDefault"]:checked').value,
                        introduction: document.querySelector("#introduction").value,
                        photo: photodata
                    })
                })
                editModal.toggle()
                location.hash = "userslist"

            };
            // 添加新的 save 事件监听器
            saveButton.addEventListener("click", currentSave);
        } else if (e.target.className.includes("del")) {
            //否则点击的是删除按钮
            delModal.toggle()
            let des = ""
            if (des) {
                yesdel.removeEventListener("click", des)
            }

            des = async () => {
                await fetch(`http://localhost:3000/admins/${updataid}`, {
                    method: "delete"
                }).then(res => res.json())
                delModal.toggle()
                location.hash = "userslist"
            }

            yesdel.addEventListener("click", des)

        }
    })
}






function addnewsl() {


    let content = ""
    let coverphoto = ""
    const { createEditor, createToolbar } = window.wangEditor



    const editorConfig = {
        placeholder: 'Type here...',
        onChange(editor) {
            content = editor.getHtml()

            // 也可以同步到 <textarea>
        },
        placeholder: 'Type here...',
        onChange(editor) {
            content = editor.getHtml();
        }

    }

    const editor = createEditor({
        selector: '#editor-container',
        html: '<p><br></p>',
        config: editorConfig,
        mode: 'default', // or 'simple'
    })

    const toolbarConfig = {}

    const toolbar = createToolbar({
        editor,
        selector: '#toolbar-container',
        config: toolbarConfig,
        mode: 'default', // or 'simple'
    })



    outphoto.addEventListener("change", (e) => {
        let reader = new FileReader()
        reader.readAsDataURL(e.target.files[0])
        reader.onload = function (evt) {
            coverphoto = evt.target.result
        }
    })


    addnewform.addEventListener("submit", async (e) => {
        e.preventDefault()
        await fetch("http://localhost:3000/users", {
            method: "post",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                title: title.value,
                content: content,
                gory: gory.value,
                photo: coverphoto,
                author: JSON.parse(localStorage.getItem("token")).username
            })
        })
        location.hash = "newslist"
    })

}

async function newslister() {
    const previewmodal = new bootstrap.Modal(document.getElementById('previewmodal'))
    const delmodal = new bootstrap.Modal(document.getElementById('delmodal'))
    let list = []
    const username = JSON.parse(localStorage.getItem("token")).username
    list = await fetch(`http://localhost:3000/users?author=${username}`).then(res => res.json())



    const lists = document.querySelector("#lists")
    lists.innerHTML = list.map(item => `
                <tr>
                    <td >
                    <div style="display:flex;  align-items: center; height:66.8px">
                    ${item.title}</td>
                    </div>
                    <td >
                    <div style="height:50px; display:flex; align-items: center;height:66.8px ">${item.gory}</div>
                    </td>
                    <td >
                    <div  style ="display:flex ;align-items: center; justify-content: center;  height:66.8px; border-radius:50%">
                    <button type="button" class="btn btn-success btn-sm  preview"  data-id="${item.id}">预览</button>
                    <button type="button" class="btn btn-primary btn-sm edit" data-id="${item.id}">编辑</button>
                    <button type="button" class="btn btn-danger btn-sm  del" data-id="${item.id}">删除</button>
                    </div>
                    </td>
                </tr>
        
        `).join("")



    lists.addEventListener("click", async (e) => {
        const ids = e.target.dataset.id
        console.log(ids);

        if (e.target.className.includes("preview")) {
            console.log("预览")
            previewmodal.toggle()


            const obj = list.filter(item => item.id == e.target.dataset.id)[0]
            console.log(obj);
            titles.innerHTML = obj.title
            contents.innerHTML = obj.content


        } else if (e.target.className.includes("edit")) {
            console.log("编辑")
            await resources("/code/admin/views/home/body/body_newslist/edit.html", "#border_box")

            let evn = null
            if (evn) {
                dianji.removeEventListener("click", evn)
            }
            evn = async (e) => {
                e.preventDefault()
                await resources("/code/admin/views/home/body/body_newslist/newslist.html", "#border_box")
                newslister()
            }
            dianji.addEventListener("click", evn)


            const objs = list.filter(item => item.id == e.target.dataset.id)[0]
            title.value = objs.title
            let cont = ""
            cont = objs.content
            const { createEditor, createToolbar } = window.wangEditor
            const editorConfig = {
                placeholder: 'Type here...',
                onChange(editor) {
                    cont = editor.getHtml();
                    // 也可以同步到 <textarea>
                },
            }
            const editor = createEditor({
                selector: '#editor-container',
                html: cont,
                config: editorConfig,
                mode: 'default', // or 'simple'
            })

            const toolbarConfig = {}

            const toolbar = createToolbar({
                editor,
                selector: '#toolbar-container',
                config: toolbarConfig,
                mode: 'default', // or 'simple'
            })

            gory.value = objs.gory

            let photols = ""
            console.log(objs.author);
            console.log(objs.photo);


            photols = objs.photo

            outphotos.addEventListener("change", (e) => {
                let reader = new FileReader()
                reader.readAsDataURL(e.target.files[0])
                reader.onload = function (evt) {

                    photols = evt.target.result
                }
            })

            editnewform.addEventListener("submit", async (e) => {
                console.log(objs.id);
                console.log();
                await fetch(`http://localhost:3000/users/${ids}`, {
                    method: "PATCH",
                    headers: {
                        "content-type": "application/json"
                    },
                    body: JSON.stringify({
                        title: title.value,
                        content: cont,
                        gory: gory.value,
                        photo: photols
                    })
                }
                )
                await resources("/code/admin/views/home/body/body_newslist/newslist.html", "#border_box")
                newslister()

            })

        } else if (e.target.className.includes("del")) {
            console.log("删除")
            delmodal.toggle()
            let des = ""
            if (des) {
                yesdel.removeEventListener("click", des)
            }

            des = async () => {
                await fetch(`http://localhost:3000/users/${ids}`, {
                    method: "delete"
                }).then(res => res.json())
                delmodal.toggle()
                location.hash = "newslist"
            }

            yesdel.addEventListener("click", des)




        }
    })








}





async function resources(url, id) {//渲染页面方法
    const adduser = await fetch(url
    ).then(function (response) {
        return response.text()
    })
    document.querySelector(id).innerHTML = adduser

}


async function defaults() {//加载侧边栏和节点数据、资源url
    if (globalElements !== null) {
        return globalElements;
    }
    const top_url = "/code/admin/components/top/index.html"
    const sidemenu_url = "/code/admin/components/sidemenu/index.html"
    const body_home_url = "/code/admin/views/home/body/body_home/home.html"
    const adduser_url = "/code/admin/views/home/body/body_adduser/adduser.html"
    const userslist_url = "/code/admin/views/home/body/body_userslist/userslist.html"
    const createnew_url = "/code/admin/views/home/body/body_newsadd/newsadd.html"
    const newslist_url = "/code/admin/views/home/body/body_newslist/newslist.html"
    await resources(sidemenu_url, ".sidemenu")
    const home = document.querySelector("#sidemenu-home")
    const adduser = document.querySelector("#adduser")
    const userslist = document.querySelector("#userslist")
    const createnew = document.querySelector("#createnew")
    const newslist = document.querySelector("#newslist")
    const border_box = document.querySelector("#border_box")
    const border_id = "#border_box"

    return {
        adduser: adduser,
        userslist: userslist,
        createnew: createnew,
        newslist: newslist,
        home: home,
        border_box: border_box,
        border_id: border_id,
        top_url: top_url,
        sidemenu_url: sidemenu_url,
        body_home_url: body_home_url,
        adduser_url: adduser_url,
        userslist_url: userslist_url,
        createnew_url: createnew_url,
        newslist_url: newslist_url
    }

}




async function load() {//主方法


    globalElements = await defaults()
    const { adduser, userslist, createnew, newslist, home, border_box, border_id,
        top_url, body_home_url, adduser_url, userslist_url, createnew_url, newslist_url } = globalElements//border_box是节点

    if (localStorage.getItem("token")) {
        const toptext = await fetch(top_url
        ).then(function (response) {
            return response.text()
        })
        document.querySelector(".top").innerHTML = toptext

        requestAnimationFrame(() => {
            rendertop();
        })







        function sidemenulistener() {
            let isadmin = JSON.parse(localStorage.getItem("token")).role
            if (isadmin == undefined || isadmin == "user") {
                isadmin = false
            }
            if (isadmin == "admin") {
                isadmin = true
            }

            if (!isadmin) {
                document.querySelector("#users").remove()
            }


            const routes = {
                "": body_home_url,
                "adduser": isadmin ? adduser_url : null,
                "userslist": isadmin ? userslist_url : null,
                "createnew": createnew_url,
                "newslist": newslist_url,
                "home": body_home_url,
                "edit": "/code/admin/views/home/body/body_newslist/edit.html"
                // #userslist 对应用户列表页面
            };


            function hasher() {
                const currentHash = window.location.hash.slice(1);
                const pagePath = routes[currentHash];
                if (pagePath == null) {
                    location.href = "https://www.baidu.com/non_existent_page"
                }
                return { pagePath, currentHash }
            }

            async function pag(pagePath, currentHash) {
                if (currentHash == "adduser") {

                    color(adduser)
                    await resources(pagePath, border_id)
                    creatuser()
                }
                if (currentHash == "userslist") {
                    color(userslist)
                    await resources(pagePath, border_id)
                    userlists()
                }
                if (currentHash == "createnew") {
                    color(createnew)
                    await resources(pagePath, border_id)
                    addnewsl()
                }
                if (currentHash == "newslist") {
                    color(newslist)
                    await resources(pagePath, border_id)
                    newslister()
                }
                if (currentHash == "") {
                    color(home)
                    await resources(body_home_url, border_id)
                    homer()
                }
            }



            (async () => {
                const { pagePath, currentHash } = hasher();
                await pag(pagePath, currentHash); // 必须用await等待异步加载
            })();

            // 监听hash变化（点击导航时触发）点击a标签，hash会发生变化的原理
            window.addEventListener("hashchange", (e) => {
                e.preventDefault()
                const { pagePath, currentHash } = hasher()
                pag(pagePath, currentHash)


            })


        }
        sidemenulistener()
        // 在全局（比如 load 函数开头）添加
    }
    else {
        location.href = "/code/admin/views/login/index.html"
    }
}

export { load }
