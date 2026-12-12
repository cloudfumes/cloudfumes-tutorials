const http = require("http");
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ shop: "Kartly", status: "open", host: require("os").hostname() }));
}).listen(port, () => console.log(`Kartly listening on ${port}`));
