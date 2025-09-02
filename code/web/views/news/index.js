
import { load } from "/code/web/util/LoadView.js"

load("topbar-news") //加载topbar 

let list = []
search.oninput = async function () {
    // console.log(search.value)
    if (!search.value) {
        document.querySelector(".list-group").style.display = "none"
        return
    }
    document.querySelector(".list-group").style.display = "block"
    let res = await fetch("http://localhost:3000/users?title_like=" + search.value).then(res => res.json())
    // console.log(res)
    document.querySelector(".list-group").innerHTML = res.map(item => `
    <li class="list-group-item"><a href="/code/web/views/detail/index.html?id=${item.id}">${item.title}</a></li>
    `).join("")
}
search.onblur = function () {
    setTimeout(() => {
        document.querySelector(".list-group").style.display = "none"
    }, 250)
}


async function render() {
    await renderList()
    await renderTab()
}

async function renderList() {
    list = await fetch("http://localhost:3000/users").then(res => res.json())
    list.reverse()//倒序
    //    console.log(list.slice(0,4))
    let cardcontainer = document.querySelector(".cardContainer")
    cardcontainer.innerHTML = list.slice(0, 4).map(item => `
   <div class="card" data-id="${item.id}">
        <div style="background-image:url(${item.photo});" class="imgcover"></div>
        <div class="card-body">
            <h5 class="card-title" style="font-size:16px">${item.title}</h5>
            <p class="card-text" style="font-size:12px;color:gray;">作者:${item.author}</p>
        </div>
    </div>
   `).join("")

    for (let item of document.querySelectorAll(".card")) {
        // console.log(item.dataset.id)
        item.onclick = function () {
            location.href = `/code/web/views/detail/index.html?id=${item.dataset.id}`
        }
    }
}

function renderTab() {
    console.log(list)
    //因为我这里list数组中的对象gory键的值是字符串 为"典型案例"的类型
    let categoryObj = _.groupBy(list, item => item.gory)//返回成对象
    //对list数组中每个对象为gory键的值进行分组，我这里是三组  ['最新动态', '典型案例', '通知公告']
    console.log(categoryObj)
    let categoryKeys = Object.keys(categoryObj); // 获取所有对象的键名
    //获得获取对象所有的键名
    console.log(categoryKeys)
    let categoryArray = categoryKeys.map(key => categoryObj[key]); // 转换成数组
    //map 函数会遍历 categoryKeys 数组，对每个键名（key）执行 categoryObj[key]，获取该键对应的分组数据
    console.log(categoryArray)
    let tabs = [tab0, tab1, tab2]
    tabs.forEach((item, index) => {
        item.innerHTML = categoryArray[index]?.map(item =>
            `<div class="listitem" data-id="${item.id}">
                <img src="${item.photo}" data-id="${item.id}"/>
                <div data-id="${item.id}">${item.title}</div>
                <p class="card-text" style="font-size:12px;color:gray;" data-id="${item.id}">作者:${item.author}</p>
            </div>`
        ).join("") || ""

        item.onclick = function (evt) {
            // console.log("111",evt.target.dataset.id)
            location.href = `/code/web/views/detail/index.html?id=${evt.target.dataset.id}`
        }
    })


}

render()