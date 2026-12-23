let ants = []
let grid = []
let cell_size = 10
let food = []
var ant_population = 100
let colonies = [{x:200,y:500,r:255,g:0,b:0,colour:"red",stored_food:20},{x:1000,y:100,r:0,g:0,b:255,colour:"blue",stored_food:20}]
var r = 0
var b = 0
var fpa = 5
var sc = 10
var wc = 5
let territory = []
let territory_size = 50
let red_history = []
let blue_history = []
function setup(){
    createCanvas(1200,600)
    for (let x = 0; x < colonies.length; x++) {
        ants.push(new Ant(x, "queen"))
        for (let y = 0; y < ant_population; y++) {
            let num = Math.random()
            let type
            if (num >=0.8){
                type = "soldier"
            } else{
                type = "worker"
            }
            ants.push(new Ant(x, type))
        }
    }    
    for (let x = 0; x < width / cell_size; x++) {
        grid[x] = []
        for (let y = 0; y < height / cell_size; y++) {
            grid[x][y] = {food: [0, 0],home: [0, 0]}
        }
    }
    for (let x = 0; x < width / territory_size; x++) {
        territory[x] = []

        for (let y = 0; y < height / territory_size; y++) {
            territory[x][y] = -1
        }
    }
}


function draw() {
    background(0,255,0)
    drawTerritory()
    updatePheromones()
    drawPheromones()
    if (frameCount % 5 == 0) {
        checkFights()
    }
    regenerateFood()
    if (frameCount % 60 == 0) {
        updateTerritory()
    }
    for (let x = ants.length - 1; x >= 0; x--) {
        let ant = ants[x]         
        if (ant.type != "queen") {
            let energy_use = ant.genes.efficiency
            if (ant.type == "soldier") {
                energy_use *= 0.8
            }
            ant.hunger -= energy_use
        }
        if (ant.hunger <= 0) {
            ants.splice(x, 1)
            continue
        }
        if (ant.type == "queen") {
            fill(colonies[ant.colony].colour)
            circle(ant.x, ant.y, 12)
            continue
        }
        if (ant.type == "soldier") {
            soldier(ant)
        }
        else if (ant.have_food) {
            returnToHome(ant)
        }
        else {
            followPheromones(ant)
        }
        ant.x += cos(ant.direction) * ant.speed
        ant.y += sin(ant.direction) * ant.speed
        if (ant.x < 0 || ant.x > width) {
            ant.direction = PI - ant.direction
        }
        if (ant.y < 0 || ant.y > height)    {
            ant.direction = -ant.direction
        }
        ant.x = constrain(ant.x, 0, width)
        ant.y = constrain(ant.y, 0, height)
        checkFood(ant)
        checkNest(ant)
        if (frameCount % 10 == 0) {
            makePheromone(ant)
        }
        fill(ant.have_food ? "yellow" : colonies[ant.colony].colour)
        circle(ant.x, ant.y, 5)
    }
    if (frameCount % 300 == 0) {
        reproduce()
    }
    if (frameCount % 60 == 0) {
        recordPopulation()
    }
    r = 0
    b = 0
    for (let x = 0;x<ants.length;x++) {
        if (ants[x].colony == 0) {
            r++
        } else {
            b++
        }
    }  
    for (let x = 0; x < food.length; x++) {
        let piece = food[x]
        fill(255, 255, 0)
        let size = map(piece.amount, 0, 50, 4, 20)
        circle(piece.x, piece.y, size)
    } 
    for (let x= 0;x<colonies.length;x++){
        let colony = colonies[x]
        fill(colony.r,colony.g,colony.b)
        circle(colony.x,colony.y,32)
    }
    drawGraph()
    document.getElementById("info").innerHTML = "Red ants: " + r +" | Red food: " + colonies[0].stored_food +
                                                " | Blue ants: " + b + " | Blue food: " + colonies[1].stored_food
    textSize(40)
    textAlign(CENTER)
    if (r==0 && b>0){
        fill(0, 0, 255)
        text("BLUE WINS!", width / 2, 200)
    } else if (r>0 && b==0) {
        fill(255, 0, 0)
        text("RED WINS!", width / 2, 200)
    } else if(r==0 && b==0){
        fill(128)
        text("TIE!", width / 2, 200)
    }
}


function Ant(colony, type, genes = null) {
    this.colony = colony
    this.type = type
    this.x = colonies[colony].x
    this.y = colonies[colony].y
    this.direction = random(TWO_PI)
    if (genes != null) {
        this.genes = genes
    } else {
        this.genes = {speed: random(1.5, 2.5),efficiency: random(0.015, 0.025),vision: random(15, 25)}
    }
    this.speed = this.genes.speed
    if (type == "soldier") {
        this.speed *= 1.2
        this.state = "patrol"
    }
    if (type == "queen") {
        this.speed = 0
    }
    this.have_food = false
    this.max_energy = type == "soldier" ? 150 : 100  
    this.hunger = this.max_energy
}

function mousePressed() {
    food.push({x: mouseX,y: mouseY,amount: 50,maxAmount: 50,regeneration: 0.02})
}

function getRandomNum(min, max) {
    return Math.random() * (max - min) + min
}

function makePheromone(ant) {
    let x = floor(ant.x / cell_size)
    let y = floor(ant.y / cell_size)
    if (grid[x] && grid[x][y]) {
        let type = ant.have_food ? "food" : "home"
        grid[x][y][type][ant.colony] = 100
    }
}


function updatePheromones() {
    for (let x = 0; x < grid.length; x++) {
        for (let y = 0; y < grid[x].length; y++) {
            for (let c = 0; c < colonies.length; c++) {
                grid[x][y].food[c] *= 0.99
                grid[x][y].home[c] *= 0.99
                if (grid[x][y].food[c] < 1) {
                    grid[x][y].food[c] = 0
                }
                if (grid[x][y].home[c] < 1) {
                    grid[x][y].home[c] = 0
                }
            }
        }
    }
}


function drawPheromones() {
    noStroke()
    for (let x = 0; x < grid.length; x++) {
        for (let y = 0; y < grid[x].length; y++) {
            let p = grid[x][y]
            for (let c = 0; c < colonies.length; c++) {
                if (p.home[c] > 0) {
                    fill(colonies[c].r,colonies[c].g,colonies[c].b,p.home[c])
                    rect(x * cell_size, y * cell_size, cell_size, cell_size)
                }
                if (p.food[c] > 0) {
                    fill(255, 255, 0, p.food[c])
                    rect(x * cell_size, y * cell_size, cell_size, cell_size)
                }
            }
        }
    }
}

function sensePheromones(ant, offset) {
    let angle = ant.direction + offset
    let vision = ant.genes.vision
    if (ant.type == "soldier") {
        vision *= 1.3
    }
    let x = floor((ant.x + cos(angle) * vision) / cell_size)
    let y = floor((ant.y + sin(angle) * vision) / cell_size)
    if (!grid[x] || !grid[x][y]) {
        return 0
    }
    let type = ant.have_food ? "home" : "food"
    return grid[x][y][type][ant.colony]
}

function followPheromones(ant) {
    let left = sensePheromones(ant, -0.5)
    let forward = sensePheromones(ant, 0)
    let right = sensePheromones(ant, 0.5)
    if (left > forward && left > right) {
        ant.direction -= 0.2
    }
    else if (right > forward && right > left) {
        ant.direction += 0.2
    }
    else {
        ant.direction += random(-0.1, 0.1)
    }
}
function checkFood(ant) {
    if (ant.have_food || ant.type != "worker") {
        return
    }
    for (let x = food.length - 1; x >= 0; x--) {
        if (food[x].amount >= 1 && dist(ant.x, ant.y, food[x].x, food[x].y) < 10) {
            ant.have_food = true
            ant.direction += PI
            ant.hunger = min(ant.max_energy, ant.hunger + 30)
            food[x].amount--
            break
        }
    }
}
function checkNest(ant) {
    let nest = colonies[ant.colony]
    if (dist(ant.x, ant.y, nest.x, nest.y) < 16) {
        if (ant.have_food) {
            nest.stored_food++
            ant.have_food = false
            ant.direction += PI
        }
        if (ant.hunger < ant.max_energy/2 && nest.stored_food > 0) {
            nest.stored_food--
            ant.hunger = ant.max_energy
        }
    }
}
function returnToHome(ant) {
    let nest = colonies[ant.colony]
    let angle = atan2(nest.y - ant.y,nest.x - ant.x)
    let diff = atan2(sin(angle - ant.direction),cos(angle - ant.direction))
    ant.direction += diff * 0.1
}
function checkFights() {
    let dead = new Set()
    for (let a = 0; a < ants.length; a++) {
        if (dead.has(a)) {
            continue
        }

        for (let b = a + 1; b < ants.length; b++) {
            if (ants[a].colony == ants[b].colony||dead.has(b)) {
                continue
            }
            if ((ants[a].type == "soldier" && ants[a].state == "return") || (ants[b].type == "soldier" && ants[b].state == "return")) {
                continue
            }
            if (dist(ants[a].x, ants[a].y, ants[b].x, ants[b].y) < 6) {
                let energy_a = ants[a].hunger
                let energy_b = ants[b].hunger
                if (energy_a > energy_b) {
                    ants[a].hunger = energy_a - energy_b
                    dead.add(b)
                }
                else if (energy_b > energy_a) {
                    ants[b].hunger = energy_b - energy_a
                    dead.add(a)
                    break
                }
                else {
                    dead.add(a)
                    dead.add(b)
                    break
                }
            }
        }
    }
    for (let x = ants.length - 1; x >= 0; x--) {
        if (dead.has(x)) {
            ants.splice(x, 1)
        }
    }
}
function reproduce() {
    for (let c = 0; c < colonies.length; c++) {
        let queen_alive = ants.some(ant => ant.colony == c && ant.type == "queen")
        if (!queen_alive) {
            continue
        }
        let colony = colonies[c]
        let num = Math.random()
        let type
        if (num >=0.8){
            type = "soldier"
        } else{
            type = "worker"
        }
        var cost
        if (type == "worker"){
            cost = 5
        } else{
            cost = 10
        }
        if (colony.stored_food >= cost) {
            colony.stored_food -= cost
            let parents = ants.filter(ant => ant.colony == c && ant.type != "queen")
            let parent = random(parents)
            let genes = parent ? mutate(parent.genes): null
            ants.push(new Ant(c, type, genes))
        }
    }
}
function soldier(ant) {
    let nest = colonies[ant.colony]
    if (ant.hunger < ant.max_energy / 2.5) {
        ant.state = "return"
    }
    if (ant.state == "return") {
        returnToHome(ant)
        if (dist(ant.x, ant.y, nest.x, nest.y) < 16 && ant.hunger > 80) {
            ant.state = "patrol"
        }
        return
    }
    let nearest = null
    let nearest_distance = Infinity
    for (let x = 0; x < ants.length; x++) {
        let enemy = ants[x]
        if (enemy.colony == ant.colony) {
            continue
        }
        let d = dist(ant.x, ant.y, enemy.x, enemy.y)
        if (d < nearest_distance) {
            nearest_distance = d
            nearest = enemy
        }
    }
    if (nearest != null && nearest_distance < 150) {
        ant.state = "attack"
        let angle = atan2(nearest.y - ant.y,nearest.x - ant.x)
        let diff = atan2(sin(angle - ant.direction),cos(angle - ant.direction))

        ant.direction += diff * 0.2
    } else {
        ant.state = "patrol"
        ant.direction += random(-0.15, 0.15)
        if (dist(ant.x, ant.y, nest.x, nest.y) > 200) {
            returnToHome(ant)
        }
    }
}
function regenerateFood() {
    for (let x=0;x<food.length;x++) {
        let piece = food[x]
        piece.amount = min(
            piece.maxAmount,
            piece.amount + piece.regeneration
        )
    }
}
function mutate(genes) {
    return {
        speed: constrain(genes.speed + random(-0.1, 0.1),1,4),
        efficiency: constrain(genes.efficiency + random(-0.002, 0.002),0.005,0.05),
        vision: constrain(genes.vision + random(-2, 2),5,40)
    }
}
function updateTerritory() {
    for (let x = 0; x < territory.length; x++) {
        for (let y = 0; y < territory[x].length; y++) {
            let red = 0
            let blue = 0
            for (let x=0;x<ants.length;x++) {
                let ant = ants[x]
                let tx = floor(ant.x / territory_size)
                let ty = floor(ant.y / territory_size)
                if (tx == x && ty == y) {
                    if (ant.colony == 0) {
                        red++
                    } else {
                        blue++
                    }
                }
            }
            if (red > blue) {
                territory[x][y] = 0
            }
            else if (blue > red) {
                territory[x][y] = 1
            }
        }
    }
}
function recordPopulation() {
    let red = 0
    let blue = 0
    for (let x=0;x<ants.length;x++) {
        let ant = ants[x]
        if (ant.colony == 0) red++
        else blue++
    }
    red_history.push(red)
    blue_history.push(blue)
    if (red_history.length > 200) {
        red_history.shift()
        blue_history.shift()
    }
}
function drawGraph() {
    let graph_x = 20
    let graph_y = 20
    let graph_w = 250
    let graph_h = 120
    fill(255, 230)
    stroke(0)
    rect(graph_x, graph_y, graph_w, graph_h)
    let max_pop = max(100,...red_history,...blue_history)
    noFill()
    stroke(255, 0, 0)
    beginShape()
    for (let i = 0; i < red_history.length; i++) {
        vertex(graph_x + i * graph_w / 200,graph_y + graph_h - red_history[i] / max_pop * graph_h)
    }
    endShape()
    stroke(0, 0, 255)
    beginShape()
    for (let i = 0; i < blue_history.length; i++) {
        vertex(graph_x + i * graph_w / 200,graph_y + graph_h - blue_history[i] / max_pop * graph_h)
    }
    endShape()
}
function drawTerritory() {
    noStroke()
    for (let x = 0; x < territory.length; x++) {
        for (let y = 0; y < territory[x].length; y++) {
            if (territory[x][y] == 0) {
                fill(255, 0, 0, 180)
            }
            else if (territory[x][y] == 1) {
                fill(0, 0, 255, 180)
            }
            else {
                continue
            }
            rect(x * territory_size,y * territory_size,territory_size,territory_size)
        }
    }
}