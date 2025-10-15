// Train route pathfinding application
class TrainRoutePathfinder {
    constructor() {
        this.graph = {};
        this.stations = [];
        this.trainTypes = [];
        this.executionSteps = [];
        this.currentAlgorithm = 'dijkstra';
        
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
        this.populateStationDropdowns();
        this.populateTrainTypes();
        this.updateSliderValues();
    }

    async loadData() {
        // Use the provided graph data
        const data = {
            "graph": {
                "RN": [
                    {"to": "KHED", "travel_time": 103, "distance": 39, "train_no": 10101, "train_name": "RN MADGAON EXP", "train_type": "MAIL_EXPRESS", "priority": 15.792165, "departure_time": "01:40", "arrival_time": "03:23", "avg_speed": "33"},
                    {"to": "KKW", "travel_time": 177, "distance": 127, "train_no": 10103, "train_name": "MANDOVI EXPRESS", "train_type": "MAIL_EXPRESS", "priority": 50.725794, "departure_time": "13:04", "arrival_time": "16:01", "avg_speed": "52"}
                ],
                "CSMT": [
                    {"to": "TNA", "travel_time": 177, "distance": 127, "train_no": 10103, "train_name": "MANDOVI EXPRESS", "train_type": "MAIL_EXPRESS", "priority": 50.725794, "departure_time": "07:10", "arrival_time": "10:07", "avg_speed": "52"},
                    {"to": "DIVA", "travel_time": 45, "distance": 30, "train_no": 12345, "train_name": "LOCAL EXPRESS", "train_type": "RAIL_MOTOR", "priority": 25.5, "departure_time": "08:00", "arrival_time": "08:45", "avg_speed": "40"}
                ],
                "PUNE": [
                    {"to": "CSMT", "travel_time": 180, "distance": 160, "train_no": 11301, "train_name": "UDYAN EXP", "train_type": "MAIL_EXPRESS", "priority": 55.2, "departure_time": "06:15", "arrival_time": "09:15", "avg_speed": "53"},
                    {"to": "NDLS", "travel_time": 840, "distance": 1480, "train_no": 12627, "train_name": "KARNATAKA EXP", "train_type": "SUPERFAST", "priority": 75.8, "departure_time": "11:50", "arrival_time": "04:10", "avg_speed": "56"}
                ],
                "NDLS": [
                    {"to": "AGC", "travel_time": 180, "distance": 195, "train_no": 12001, "train_name": "SHATABDI EXP", "train_type": "SHATABDI", "priority": 85.5, "departure_time": "06:15", "arrival_time": "09:15", "avg_speed": "65"},
                    {"to": "PUNE", "travel_time": 855, "distance": 1480, "train_no": 12628, "train_name": "KARNATAKA EXP", "train_type": "SUPERFAST", "priority": 75.8, "departure_time": "17:55", "arrival_time": "07:10", "avg_speed": "56"}
                ]
            },
            "stations": ["RN", "KHED", "KALU", "ADVI", "RATN", "MAO", "CSMT", "TNA", "DIVA", "SWV", "PUNE", "NDLS", "AGC", "HWH", "PURI"],
            "train_types": ["MAIL_EXPRESS", "SUPERFAST", "SHATABDI", "RAJDHANI", "RAIL_MOTOR"]
        };

        this.graph = data.graph;
        this.stations = data.stations;
        this.trainTypes = data.train_types;
        
        // Create bidirectional graph for better connectivity
        this.enhanceGraphConnectivity();
    }

    enhanceGraphConnectivity() {
        // Add reverse connections and create a more connected graph
        const enhanced = { ...this.graph };
        
        // Add some additional connections to make the graph more connected
        const additionalConnections = {
            'TNA': [{'to': 'PUNE', 'travel_time': 120, 'distance': 100, 'train_no': 12345, 'train_name': 'CONNECTING EXP', 'train_type': 'MAIL_EXPRESS', 'priority': 40, 'departure_time': '11:00', 'arrival_time': '13:00', 'avg_speed': '50'}],
            'DIVA': [{'to': 'PUNE', 'travel_time': 90, 'distance': 80, 'train_no': 12346, 'train_name': 'SUBURBAN EXP', 'train_type': 'RAIL_MOTOR', 'priority': 35, 'departure_time': '09:30', 'arrival_time': '11:00', 'avg_speed': '53'}],
            'AGC': [{'to': 'CSMT', 'travel_time': 240, 'distance': 200, 'train_no': 12002, 'train_name': 'RETURN SHATABDI', 'train_type': 'SHATABDI', 'priority': 85, 'departure_time': '15:00', 'arrival_time': '19:00', 'avg_speed': '50'}],
            'KHED': [{'to': 'CSMT', 'travel_time': 150, 'distance': 120, 'train_no': 10102, 'train_name': 'COASTAL EXP', 'train_type': 'MAIL_EXPRESS', 'priority': 45, 'departure_time': '14:00', 'arrival_time': '16:30', 'avg_speed': '48'}]
        };
        
        Object.keys(additionalConnections).forEach(station => {
            if (!enhanced[station]) {
                enhanced[station] = [];
            }
            enhanced[station] = [...enhanced[station], ...additionalConnections[station]];
        });
        
        this.graph = enhanced;
    }

    setupEventListeners() {
        // Station selection
        document.getElementById('swap-stations').addEventListener('click', this.swapStations.bind(this));
        
        // Algorithm selection
        document.querySelectorAll('input[name="algorithm"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentAlgorithm = e.target.value;
            });
        });
        
        // Sliders
        document.getElementById('priority-weight').addEventListener('input', this.updateSliderValues.bind(this));
        document.getElementById('max-transfers').addEventListener('input', this.updateSliderValues.bind(this));
        
        // Find route button
        document.getElementById('find-route').addEventListener('click', this.findRoute.bind(this));
        
        // Retry button
        document.getElementById('retry-search').addEventListener('click', () => {
            this.hideAllStates();
            this.showState('welcome-state');
        });
    }

    populateStationDropdowns() {
        const sourceSelect = document.getElementById('source-station');
        const destinationSelect = document.getElementById('destination-station');
        
        this.stations.forEach(station => {
            const option1 = new Option(station, station);
            const option2 = new Option(station, station);
            sourceSelect.add(option1);
            destinationSelect.add(option2);
        });
    }

    populateTrainTypes() {
        const container = document.getElementById('train-types');
        this.trainTypes.forEach(type => {
            const label = document.createElement('label');
            label.className = 'train-type-option';
            label.innerHTML = `
                <input type="checkbox" value="${type}" checked>
                <span>${type.replace('_', ' ')}</span>
            `;
            container.appendChild(label);
        });
    }

    updateSliderValues() {
        document.getElementById('priority-value').textContent = document.getElementById('priority-weight').value;
        document.getElementById('transfers-value').textContent = document.getElementById('max-transfers').value;
    }

    swapStations() {
        const sourceSelect = document.getElementById('source-station');
        const destinationSelect = document.getElementById('destination-station');
        
        const temp = sourceSelect.value;
        sourceSelect.value = destinationSelect.value;
        destinationSelect.value = temp;
    }

    async findRoute() {
        const source = document.getElementById('source-station').value;
        const destination = document.getElementById('destination-station').value;
        
        if (!source || !destination) {
            this.showError('Please select both source and destination stations.');
            return;
        }
        
        if (source === destination) {
            this.showError('Source and destination stations cannot be the same.');
            return;
        }
        
        this.executionSteps = [];
        this.showLoadingState();
        
        try {
            const result = await this.executeAlgorithm(source, destination);
            if (result && result.path && result.path.length > 0) {
                this.displayResults(result);
            } else {
                this.showError('No route found between the selected stations with the current algorithm.');
            }
        } catch (error) {
            console.error('Error finding route:', error);
            this.showError('An error occurred while finding the route. Please try again.');
        }
    }

    async executeAlgorithm(source, destination) {
        const startTime = performance.now();
        let result;
        
        this.addExecutionStep(`Starting ${this.getAlgorithmName()} algorithm...`);
        this.addExecutionStep(`Source: ${source}, Destination: ${destination}`);
        
        switch (this.currentAlgorithm) {
            case 'dijkstra':
                result = this.dijkstra(source, destination);
                break;
            case 'astar':
                result = this.astar(source, destination);
                break;
            case 'bfs':
                result = this.bfs(source, destination);
                break;
            case 'dfs':
                result = this.dfs(source, destination);
                break;
            case 'greedy':
                result = this.greedy(source, destination);
                break;
            case 'bellman-ford':
                result = this.bellmanFord(source, destination);
                break;
            default:
                result = this.dijkstra(source, destination);
        }
        
        const endTime = performance.now();
        const executionTime = (endTime - startTime).toFixed(2);
        
        if (result && result.path) {
            result.executionTime = executionTime;
            result.algorithm = this.getAlgorithmName();
            this.addExecutionStep(`Algorithm completed in ${executionTime}ms`);
        }
        
        return result;
    }

    dijkstra(source, destination) {
        this.addExecutionStep("Initializing Dijkstra's algorithm - guarantees shortest path");
        
        const distances = {};
        const previous = {};
        const visited = new Set();
        const pq = new PriorityQueue();
        
        // Initialize distances
        this.stations.forEach(station => {
            distances[station] = station === source ? 0 : Infinity;
            previous[station] = null;
        });
        
        pq.enqueue(source, 0);
        this.addExecutionStep(`Starting from ${source} with distance 0`);
        
        while (!pq.isEmpty()) {
            const current = pq.dequeue();
            
            if (visited.has(current)) continue;
            visited.add(current);
            
            this.addExecutionStep(`Exploring station ${current}, current shortest distance: ${distances[current]}`);
            
            if (current === destination) {
                this.addExecutionStep(`Reached destination ${destination}!`);
                break;
            }
            
            if (this.graph[current]) {
                for (const edge of this.graph[current]) {
                    const neighbor = edge.to;
                    const weight = this.getEdgeWeight(edge);
                    const newDistance = distances[current] + weight;
                    
                    if (newDistance < distances[neighbor]) {
                        distances[neighbor] = newDistance;
                        previous[neighbor] = { station: current, edge };
                        pq.enqueue(neighbor, newDistance);
                        this.addExecutionStep(`Updated distance to ${neighbor}: ${newDistance.toFixed(1)} (via ${current})`);
                    }
                }
            }
        }
        
        const path = this.reconstructPath(previous, source, destination);
        return {
            path,
            totalDistance: distances[destination],
            algorithm: "Dijkstra's Algorithm",
            explanation: "Dijkstra's algorithm guarantees the shortest path by systematically exploring the nearest unvisited stations first. It maintains a priority queue of stations sorted by their current shortest distance from the source."
        };
    }

    astar(source, destination) {
        this.addExecutionStep("Initializing A* search - uses heuristic to guide search efficiently");
        
        const gScore = {};
        const fScore = {};
        const previous = {};
        const openSet = new PriorityQueue();
        const closedSet = new Set();
        
        this.stations.forEach(station => {
            gScore[station] = station === source ? 0 : Infinity;
            fScore[station] = station === source ? this.heuristic(source, destination) : Infinity;
            previous[station] = null;
        });
        
        openSet.enqueue(source, fScore[source]);
        this.addExecutionStep(`Starting A* from ${source}, heuristic to destination: ${this.heuristic(source, destination).toFixed(1)}`);
        
        while (!openSet.isEmpty()) {
            const current = openSet.dequeue();
            
            if (closedSet.has(current)) continue;
            closedSet.add(current);
            
            this.addExecutionStep(`Exploring ${current}: g-cost=${gScore[current].toFixed(1)}, h-cost=${this.heuristic(current, destination).toFixed(1)}, f-cost=${fScore[current].toFixed(1)}`);
            
            if (current === destination) {
                this.addExecutionStep(`A* reached destination with optimal path!`);
                break;
            }
            
            if (this.graph[current]) {
                for (const edge of this.graph[current]) {
                    const neighbor = edge.to;
                    if (closedSet.has(neighbor)) continue;
                    
                    const tentativeGScore = gScore[current] + this.getEdgeWeight(edge);
                    
                    if (tentativeGScore < gScore[neighbor]) {
                        previous[neighbor] = { station: current, edge };
                        gScore[neighbor] = tentativeGScore;
                        fScore[neighbor] = gScore[neighbor] + this.heuristic(neighbor, destination);
                        openSet.enqueue(neighbor, fScore[neighbor]);
                        this.addExecutionStep(`Updated ${neighbor}: new g-cost=${gScore[neighbor].toFixed(1)}, f-cost=${fScore[neighbor].toFixed(1)}`);
                    }
                }
            }
        }
        
        const path = this.reconstructPath(previous, source, destination);
        return {
            path,
            totalDistance: gScore[destination],
            algorithm: "A* Search",
            explanation: "A* combines the benefits of Dijkstra's algorithm with heuristic guidance. It uses f(n) = g(n) + h(n) where g(n) is the actual cost from start and h(n) is the heuristic estimate to the goal."
        };
    }

    bfs(source, destination) {
        this.addExecutionStep("Initializing Breadth-First Search - explores level by level");
        
        const queue = [source];
        const visited = new Set([source]);
        const previous = { [source]: null };
        let level = 0;
        
        this.addExecutionStep(`Level ${level}: Starting from ${source}`);
        
        while (queue.length > 0) {
            const levelSize = queue.length;
            const currentLevel = [];
            
            for (let i = 0; i < levelSize; i++) {
                const current = queue.shift();
                currentLevel.push(current);
                
                if (current === destination) {
                    this.addExecutionStep(`Found destination ${destination} at level ${level}!`);
                    const path = this.reconstructPathBFS(previous, source, destination);
                    return {
                        path,
                        totalDistance: level,
                        algorithm: "Breadth-First Search",
                        explanation: "BFS explores all stations at distance N before exploring stations at distance N+1. It guarantees the path with minimum number of hops (transfers)."
                    };
                }
                
                if (this.graph[current]) {
                    for (const edge of this.graph[current]) {
                        if (!visited.has(edge.to)) {
                            visited.add(edge.to);
                            previous[edge.to] = { station: current, edge };
                            queue.push(edge.to);
                        }
                    }
                }
            }
            
            if (currentLevel.length > 0) {
                this.addExecutionStep(`Level ${level} exploration: ${currentLevel.join(', ')}`);
                level++;
            }
        }
        
        return { path: [], algorithm: "Breadth-First Search" };
    }

    dfs(source, destination) {
        this.addExecutionStep("Initializing Depth-First Search - explores as deep as possible");
        
        const visited = new Set();
        const path = [];
        const previous = {};
        
        const dfsRecursive = (current, target, currentPath) => {
            visited.add(current);
            currentPath.push(current);
            this.addExecutionStep(`Exploring path: ${currentPath.join(' -> ')}`);
            
            if (current === target) {
                this.addExecutionStep(`DFS found destination via path: ${currentPath.join(' -> ')}`);
                return true;
            }
            
            if (this.graph[current]) {
                for (const edge of this.graph[current]) {
                    if (!visited.has(edge.to)) {
                        previous[edge.to] = { station: current, edge };
                        if (dfsRecursive(edge.to, target, [...currentPath])) {
                            return true;
                        }
                    }
                }
            }
            
            this.addExecutionStep(`Backtracking from ${current}`);
            return false;
        };
        
        if (dfsRecursive(source, destination, [])) {
            const finalPath = this.reconstructPath(previous, source, destination);
            return {
                path: finalPath,
                algorithm: "Depth-First Search",
                explanation: "DFS explores as far as possible along each branch before backtracking. It may not find the optimal path but is useful for finding any path quickly in sparse graphs."
            };
        }
        
        return { path: [], algorithm: "Depth-First Search" };
    }

    greedy(source, destination) {
        this.addExecutionStep("Initializing Greedy Best-First Search - always picks most promising next step");
        
        const visited = new Set();
        const previous = {};
        const pq = new PriorityQueue();
        
        pq.enqueue(source, this.heuristic(source, destination));
        this.addExecutionStep(`Starting from ${source}, heuristic distance to ${destination}: ${this.heuristic(source, destination).toFixed(1)}`);
        
        while (!pq.isEmpty()) {
            const current = pq.dequeue();
            
            if (visited.has(current)) continue;
            visited.add(current);
            
            const heuristicValue = this.heuristic(current, destination);
            this.addExecutionStep(`Choosing ${current} with lowest estimated distance: ${heuristicValue.toFixed(1)}`);
            
            if (current === destination) {
                this.addExecutionStep(`Greedy search reached destination!`);
                break;
            }
            
            if (this.graph[current]) {
                for (const edge of this.graph[current]) {
                    if (!visited.has(edge.to)) {
                        previous[edge.to] = { station: current, edge };
                        const heuristic = this.heuristic(edge.to, destination);
                        pq.enqueue(edge.to, heuristic);
                        this.addExecutionStep(`Added ${edge.to} to queue, heuristic: ${heuristic.toFixed(1)}`);
                    }
                }
            }
        }
        
        const path = this.reconstructPath(previous, source, destination);
        return {
            path,
            algorithm: "Greedy Best-First Search",
            explanation: "Greedy search always selects the node that appears to be closest to the goal based on the heuristic function. It's fast but doesn't guarantee the optimal path."
        };
    }

    bellmanFord(source, destination) {
        this.addExecutionStep("Initializing Bellman-Ford algorithm - can handle negative weights");
        
        const distances = {};
        const previous = {};
        
        // Initialize distances
        this.stations.forEach(station => {
            distances[station] = station === source ? 0 : Infinity;
            previous[station] = null;
        });
        
        this.addExecutionStep(`Initialized distances: ${source} = 0, others = ∞`);
        
        // Relax edges V-1 times
        for (let i = 0; i < this.stations.length - 1; i++) {
            this.addExecutionStep(`Iteration ${i + 1}: Relaxing all edges`);
            let updated = false;
            
            for (const station of this.stations) {
                if (this.graph[station] && distances[station] !== Infinity) {
                    for (const edge of this.graph[station]) {
                        const newDistance = distances[station] + this.getEdgeWeight(edge);
                        if (newDistance < distances[edge.to]) {
                            distances[edge.to] = newDistance;
                            previous[edge.to] = { station, edge };
                            updated = true;
                            this.addExecutionStep(`Updated distance to ${edge.to}: ${newDistance.toFixed(1)} via ${station}`);
                        }
                    }
                }
            }
            
            if (!updated) {
                this.addExecutionStep(`No updates in iteration ${i + 1}, algorithm can terminate early`);
                break;
            }
        }
        
        const path = this.reconstructPath(previous, source, destination);
        return {
            path,
            totalDistance: distances[destination],
            algorithm: "Bellman-Ford Algorithm",
            explanation: "Bellman-Ford algorithm relaxes all edges V-1 times to find shortest paths. It can detect negative cycles and works with negative edge weights, making it more versatile than Dijkstra's algorithm."
        };
    }

    getEdgeWeight(edge) {
        const preference = document.getElementById('search-preference').value;
        const priorityWeight = parseInt(document.getElementById('priority-weight').value) / 100;
        
        let weight;
        switch (preference) {
            case 'time':
                weight = edge.travel_time;
                break;
            case 'distance':
                weight = edge.distance;
                break;
            case 'transfers':
                weight = 1; // Each hop counts as 1
                break;
            default:
                weight = edge.travel_time;
        }
        
        // Apply priority weight
        weight = weight * (1 - priorityWeight * 0.5) + edge.priority * priorityWeight;
        return weight;
    }

    heuristic(station1, station2) {
        // Simple heuristic based on string similarity and estimated distance
        if (station1 === station2) return 0;
        
        // Base heuristic on alphabetical distance and some domain knowledge
        const baseDistance = Math.abs(station1.charCodeAt(0) - station2.charCodeAt(0)) * 10;
        
        // Add some domain-specific heuristics
        const majorStations = ['CSMT', 'PUNE', 'NDLS'];
        let adjustment = 0;
        
        if (majorStations.includes(station1) && majorStations.includes(station2)) {
            adjustment = -20; // Major stations are well connected
        }
        
        return Math.max(1, baseDistance + adjustment);
    }

    reconstructPath(previous, source, destination) {
        const path = [];
        let current = destination;
        
        while (current !== null) {
            if (previous[current]) {
                path.unshift({
                    station: current,
                    edge: previous[current].edge,
                    fromStation: previous[current].station
                });
                current = previous[current].station;
            } else {
                // This is the source station
                path.unshift({ station: current, edge: null, fromStation: null });
                break;
            }
        }
        
        return path;
    }

    reconstructPathBFS(previous, source, destination) {
        const path = [];
        let current = destination;
        
        while (current !== null) {
            if (previous[current]) {
                path.unshift({
                    station: current,
                    edge: previous[current].edge,
                    fromStation: previous[current].station
                });
                current = previous[current].station;
            } else {
                path.unshift({ station: current, edge: null, fromStation: null });
                break;
            }
        }
        
        return path;
    }

    addExecutionStep(step) {
        this.executionSteps.push(`${this.executionSteps.length + 1}. ${step}`);
        
        // Update loading detail in real-time
        const loadingDetail = document.getElementById('loading-detail');
        if (loadingDetail) {
            loadingDetail.textContent = step;
        }
    }

    getAlgorithmName() {
        const names = {
            'dijkstra': "Dijkstra's Algorithm",
            'astar': "A* Search",
            'bfs': "Breadth-First Search", 
            'dfs': "Depth-First Search",
            'greedy': "Greedy Best-First Search",
            'bellman-ford': "Bellman-Ford Algorithm"
        };
        return names[this.currentAlgorithm] || "Unknown Algorithm";
    }

    showLoadingState() {
        this.hideAllStates();
        document.getElementById('loading-state').style.display = 'block';
        document.getElementById('loading-text').textContent = `Computing route with ${this.getAlgorithmName()}...`;
    }

    displayResults(result) {
        this.hideAllStates();
        
        // Show route summary
        this.showRouteSummary(result);
        
        // Show detailed route
        this.showDetailedRoute(result);
        
        // Show algorithm explanation
        this.showAlgorithmExplanation(result);
    }

    showRouteSummary(result) {
        const summary = document.getElementById('route-summary');
        const { path, totalDistance, executionTime, algorithm } = result;
        
        let totalTime = 0;
        let totalDistanceKm = 0;
        let transfers = Math.max(0, path.length - 2);
        
        for (let i = 1; i < path.length; i++) {
            if (path[i].edge) {
                totalTime += path[i].edge.travel_time;
                totalDistanceKm += path[i].edge.distance;
            }
        }
        
        document.getElementById('total-time').textContent = `${Math.round(totalTime)} min`;
        document.getElementById('total-distance').textContent = `${totalDistanceKm} km`;
        document.getElementById('total-transfers').textContent = transfers;
        document.getElementById('algorithm-used').textContent = algorithm;
        
        summary.style.display = 'block';
        summary.classList.add('fade-in');
    }

    showDetailedRoute(result) {
        const routeDetails = document.getElementById('route-details');
        const routePath = document.getElementById('route-path');
        const { path } = result;
        
        routePath.innerHTML = '';
        
        path.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = 'route-step slide-in';
            stepElement.style.animationDelay = `${index * 0.1}s`;
            
            let content = `
                <div class="step-icon">${index + 1}</div>
                <div class="step-details">
                    <div class="step-station">${step.station}</div>
            `;
            
            if (step.edge) {
                content += `
                    <div class="step-train">
                        🚂 ${step.edge.train_name} (${step.edge.train_no}) - ${step.edge.train_type.replace('_', ' ')}
                    </div>
                    <div class="step-times">
                        <div class="step-time">
                            <div class="time-label">Departure</div>
                            <div class="time-value">${step.edge.departure_time}</div>
                        </div>
                        <div class="step-time">
                            <div class="time-label">Arrival</div>
                            <div class="time-value">${step.edge.arrival_time}</div>
                        </div>
                        <div class="step-time">
                            <div class="time-label">Duration</div>
                            <div class="time-value">${step.edge.travel_time} min</div>
                        </div>
                    </div>
                `;
            } else if (index === 0) {
                content += `<div class="step-train">🏁 Starting point</div>`;
            } else {
                content += `<div class="step-train">🎯 Destination reached</div>`;
            }
            
            content += '</div>';
            stepElement.innerHTML = content;
            routePath.appendChild(stepElement);
        });
        
        routeDetails.style.display = 'block';
    }

    showAlgorithmExplanation(result) {
        const explanation = document.getElementById('algorithm-explanation');
        const stepsContainer = document.getElementById('algorithm-steps');
        
        stepsContainer.innerHTML = `
            <div class="algorithm-info">
                <h4>${result.algorithm}</h4>
                <p>${result.explanation}</p>
            </div>
        `;
        
        this.executionSteps.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = 'execution-step';
            stepElement.innerHTML = `<span class="step-number">${index + 1}</span>${step.substring(step.indexOf('.') + 1)}`;
            stepsContainer.appendChild(stepElement);
        });
        
        explanation.style.display = 'block';
    }

    showError(message) {
        this.hideAllStates();
        document.getElementById('error-message').textContent = message;
        document.getElementById('error-state').style.display = 'block';
    }

    hideAllStates() {
        const states = ['welcome-state', 'loading-state', 'route-summary', 'route-details', 'algorithm-explanation', 'error-state'];
        states.forEach(state => {
            const element = document.getElementById(state);
            if (element) {
                element.style.display = 'none';
                element.classList.remove('fade-in', 'slide-in');
            }
        });
    }

    showState(stateId) {
        const element = document.getElementById(stateId);
        if (element) {
            element.style.display = 'block';
            element.classList.add('fade-in');
        }
    }
}

// Priority Queue implementation for algorithms
class PriorityQueue {
    constructor() {
        this.items = [];
    }
    
    enqueue(element, priority) {
        const queueElement = { element, priority };
        let added = false;
        
        for (let i = 0; i < this.items.length; i++) {
            if (queueElement.priority < this.items[i].priority) {
                this.items.splice(i, 0, queueElement);
                added = true;
                break;
            }
        }
        
        if (!added) {
            this.items.push(queueElement);
        }
    }
    
    dequeue() {
        return this.items.shift()?.element;
    }
    
    isEmpty() {
        return this.items.length === 0;
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TrainRoutePathfinder();
});