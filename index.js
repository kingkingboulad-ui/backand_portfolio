const express = require('express');
const app = express();
const cors = require('cors');
const http = require("http");
const multer = require('multer');

const path = require('path')



const db = require('./db/connectiondb');
const conatctrouter = require('./router/contact.router');

const categories = require('./router/addcategory.router');
const project = require('./router/project.router');

const view = require('./router/view.router');


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));




const server = http.createServer(app);





const io = require("socket.io")(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});





io.on("connection", (socket) => {
    socket.on("join_admin", () => {
        socket.join("admin_room");
    });

    socket.on("new_contact", (data) => {
        io.to("admin_room").emit("admin_notification", data);
    });
});






app.use('/api', conatctrouter);
app.use('/api', categories);
app.use("/api",project);
app.use('/api',view)





const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});