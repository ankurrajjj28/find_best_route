const canvas = document.getElementById("mapCanvas");
const ctx = canvas.getContext("2d");

let locations = [];
let roads = [];

class Location {

    constructor(name, x, y)
    {
        this.name = name;
        this.x = x;
        this.y = y;
    }

}
function drawMap()
{
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Roads

    roads.forEach(road=>{

        let a = locations[road.from];
        let b = locations[road.to];

        ctx.beginPath();

        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);

        ctx.strokeStyle="#555";
        ctx.lineWidth=3;

        ctx.stroke();

        // Distance

        let midX=(a.x+b.x)/2;
        let midY=(a.y+b.y)/2;

        ctx.fillStyle="red";
        ctx.font="16px Arial";

        ctx.fillText(road.distance+" km",midX,midY);

    });


    // Cities

    locations.forEach(city=>{

        ctx.beginPath();

        ctx.arc(city.x,city.y,18,0,Math.PI*2);

        ctx.fillStyle="#2196F3";

        ctx.fill();

        ctx.strokeStyle="black";

        ctx.stroke();

        ctx.fillStyle="black";

        ctx.font="16px Arial";

        ctx.fillText(city.name,city.x-20,city.y+35);

    });

}
document.getElementById("addLocationBtn").onclick=function(){

    let name=prompt("Enter Location Name");

    if(!name)
        return;

    let x=Math.random()*650+50;

    let y=Math.random()*430+50;

    locations.push(new Location(name,x,y));

    drawMap();

}
document.getElementById("addRoadBtn").onclick=function(){

    if(locations.length<2)
    {
        alert("Minimum 2 Locations Required");
        return;
    }

    let from=prompt("From Location");

    let to=prompt("To Location");

    let distance=parseInt(prompt("Distance"));

    let fromIndex=locations.findIndex(c=>c.name===from);

    let toIndex=locations.findIndex(c=>c.name===to);

    if(fromIndex==-1 || toIndex==-1)
    {
        alert("Location Not Found");
        return;
    }

    roads.push({

        from:fromIndex,

        to:toIndex,

        distance:distance

    });

    drawMap();

}

function buildGraph()
{
    let graph = [];

    for(let i=0;i<locations.length;i++)
        graph.push([]);

    roads.forEach(road=>{

        graph[road.from].push({
            node:road.to,
            weight:road.distance
        });

        graph[road.to].push({
            node:road.from,
            weight:road.distance
        });

    });

    return graph;
}

function dijkstra(source,destination)
{
    const graph = buildGraph();

    let dist = new Array(locations.length).fill(Infinity);

    let visited = new Array(locations.length).fill(false);

    let parent = new Array(locations.length).fill(-1);

    dist[source]=0;

    for(let i=0;i<locations.length;i++)
    {
        let u=-1;

        for(let j=0;j<locations.length;j++)
        {
            if(!visited[j] && (u==-1 || dist[j]<dist[u]))
                u=j;
        }

        if(u==-1)
            break;

        visited[u]=true;

        graph[u].forEach(neighbour=>{

            let v=neighbour.node;
            let w=neighbour.weight;

            if(dist[u]+w<dist[v])
            {
                dist[v]=dist[u]+w;
                parent[v]=u;
            }

        });

    }

    let path=[];

    let current=destination;

    while(current!=-1)
    {
        path.unshift(current);
        current=parent[current];
    }

    return{

        path:path,
        distance:dist[destination]

    };

}

function drawShortestPath(path)
{
    drawMap();

    ctx.strokeStyle="green";
    ctx.lineWidth=6;

    for(let i=0;i<path.length-1;i++)
    {
        let a=locations[path[i]];
        let b=locations[path[i+1]];

        ctx.beginPath();

        ctx.moveTo(a.x,a.y);

        ctx.lineTo(b.x,b.y);

        ctx.stroke();
    }
}

document.getElementById("findRouteBtn").onclick=function(){

    let source=prompt("Source Location");

    let destination=prompt("Destination Location");

    let s=locations.findIndex(c=>c.name===source);

    let d=locations.findIndex(c=>c.name===destination);

    if(s==-1 || d==-1)
    {
        alert("Location Not Found");
        return;
    }

    let result=dijkstra(s,d);

    drawShortestPath(result.path);

    let output="";

    result.path.forEach((city,index)=>{

        output+=locations[city].name;

        if(index!=result.path.length-1)
            output+=" → ";

    });

    output+="<br><br>";

    output+="Total Distance : "+result.distance+" km";

    document.getElementById("output").innerHTML=output;

}