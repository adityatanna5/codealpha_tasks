const API = "http://localhost:5000";

let currentUser = localStorage.getItem("user");

/* PAGE CHECK */

if(currentUser){

    openApp();

}

/* SHOW PAGES */

function showSignup(){

    document.getElementById("loginPage").classList.add("hidden");

    document.getElementById("signupPage").classList.remove("hidden");

}

function showLogin(){

    document.getElementById("signupPage").classList.add("hidden");

    document.getElementById("loginPage").classList.remove("hidden");

}

/* SIGNUP */

async function signup(){

    const username =
    document.getElementById("signupUsername").value;

    const password =
    document.getElementById("signupPassword").value;

    const res = await fetch(API + "/signup",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            username,
            password
        })

    });

    const data = await res.json();

    alert(data.message);

    showLogin();
}

/* LOGIN */

async function login(){

    const username =
    document.getElementById("loginUsername").value;

    const password =
    document.getElementById("loginPassword").value;

    const res = await fetch(API + "/login",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            username,
            password
        })

    });

    const data = await res.json();

    if(data.success){

        localStorage.setItem("user", username);

        currentUser = username;

        openApp();

    }
    else{

        alert("Invalid Credentials");

    }

}

/* OPEN APP */

function openApp(){

    document.getElementById("loginPage").classList.add("hidden");

    document.getElementById("signupPage").classList.add("hidden");

    document.getElementById("appPage").classList.remove("hidden");

    document.getElementById("profileName").innerText =
    currentUser;

    loadPosts();

}

/* LOGOUT */

function logout(){

    localStorage.removeItem("user");

    location.reload();

}

/* CREATE POST */

async function createPost(){

    const content =
    document.getElementById("content").value;

    const image =
    document.getElementById("image").files[0];

    const formData = new FormData();

    formData.append("username", currentUser);

    formData.append("content", content);

    formData.append("image", image);

    await fetch(API + "/posts",{

        method:"POST",

        body:formData

    });

    document.getElementById("content").value="";

    document.getElementById("image").value="";

    loadPosts();

}

/* LOAD POSTS */

async function loadPosts(){

    const res = await fetch(API + "/posts");

    const posts = await res.json();

    const postsDiv = document.getElementById("posts");

    postsDiv.innerHTML = "";

    posts.reverse().forEach(post => {

        postsDiv.innerHTML += `

        <div class="post">

            <div class="post-header">

                    <img src="https://cdn-icons-png.flaticon.com/512/847/847969.png">
                <div>
                    <h3>${post.username}</h3>
                    <small>Just now</small>
                </div>

            </div>

                    <p style="margin-top:15px;">
                    ${post.content}
                    </p>

                    ${post.image ? `

                    <img 
                    src="${post.image}"
                    class="post-image"
                    >

                    ` : ""}

            <div class="post-actions">

                <button onclick="likePost('${post._id}')">
                    ❤️ ${post.likes}
                </button>

                ${post.username === currentUser ? `

                <button onclick="editPost('${post._id}')">
                    ✏️ Edit
                </button>

                <button onclick="deletePost('${post._id}')">
                    🗑 Delete
                </button>

                ` : ""}

            </div>

        </div>

        `;
    });

}

/* LIKE */

async function likePost(id){

    await fetch(API + "/like/" + id,{

        method:"PUT"

    });

    loadPosts();

}
/* ================= THEME ================= */

const savedTheme =
localStorage.getItem("theme");

const themeBtn =
document.querySelector(".theme-btn");

/* LOAD SAVED THEME */

if(savedTheme === "light"){

    document.body.classList.add("light-mode");

    themeBtn.innerHTML = "☀️";

}
else{

    themeBtn.innerHTML = "🌙";

}

/* TOGGLE THEME */

function toggleTheme(){

    document.body.classList.toggle("light-mode");

    if(document.body.classList.contains("light-mode")){

        localStorage.setItem("theme", "light");

        themeBtn.innerHTML = "☀️";

    }
    else{

        localStorage.setItem("theme", "dark");

        themeBtn.innerHTML = "🌙";

    }

}

/* DELETE POST */

async function deletePost(id){

    const confirmDelete =
    confirm("Delete this post?");

    if(!confirmDelete) return;

    await fetch(API + "/posts/" + id,{

        method:"DELETE"

    });

    loadPosts();

}

/* EDIT POST */

async function editPost(id){

    const newContent =
    prompt("Edit your post");

    if(!newContent) return;

    await fetch(API + "/posts/" + id,{

        method:"PUT",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            content:newContent
        })

    });

    loadPosts();

}