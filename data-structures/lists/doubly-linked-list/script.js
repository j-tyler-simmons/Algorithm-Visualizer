class Node {
    constructor(value) {
        this.value = value;
        this.next = null;
        this.prev = null;
    }
}

class DoublyLinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
    }

    insert(value) {
        const newNode = new Node(value);

        if(this.head === null) {
            this.head = newNode;
            this.tail = newNode;
            return;
        }

        this.tail.next = newNode;
        newNode.prev = this.tail;
        this.tail = newNode;
    }

    traverseBackward() {
        let current = this.tail;

        while (current !== null) {
            console.log(current.value);
            current = current.prev;
        }
    }

    delete(value) {
        if (this.head === null) {
            return;
        }

        if (this.head.value === value) {
            this.head = this.head.next;

            if (this.head === null) {
                this.tail = null;
            }
            else {
                this.head.prev = null;
            }

            return;
        }

        let current = this.head.next;

        while (current !== null) {
            if (current.value === value) {
                current.prev.next = current.next;

                if (current.next === null) {
                    this.tail = current.prev;
                }
                else {
                    current.next.prev = current.prev;
                }

                return;
            }

            current = current.next;
        }
    }

    search(value, onVisit = null) {
        let current = this.head;

        while (current !== null) {
            if (onVisit !== null) {
                onVisit(current);
            }

            if (current.value === value) {
                return current;
            }

            current = current.next;
        }

        return null;
    }

    reverse() {
        let current = this.head;

        while (current !== null) {
            const temp = current.next;

            current.next = current.prev;
            current.prev = temp;

            current = temp;
        }

        const temp = this.head;
        this.head = this.tail;
        this.tail = temp;
    }

    clear() {
        this.head = null;
        this.tail = null;
    }

    insertInOrder(value) {
        const newNode = new Node(value);

        // Case 1: Empty list
        if (this.head === null) {
            this.head = newNode;
            this.tail = newNode;

            return newNode;
        }

        // Case 2: Insert at head
        if (value <= this.head.value) {
            newNode.next = this.head;
            this.head.prev = newNode;
            this.head = newNode;

            return newNode;
        }

        // Case 3: Insert in middle or at tail
        let current = this.head;

        while (current.next !== null && current.next.value < value) {
            current = current.next;
        }

        newNode.next = current.next;
        newNode.prev = current;
        current.next = newNode;

        if (newNode.next === null) {
            this.tail = newNode;
        }
        else {
            newNode.next.prev = newNode;
        }

        return newNode;
    }
}

const listContainer = document.getElementById("list-container");

// Operation GUI
const operationSelect = document.getElementById("operation-select");
const operationInput = document.getElementById("operation-input");
const runOperationButton = document.getElementById("run-operation");
const operationStatus = document.getElementById("operation-status");

// Event Listeners
runOperationButton.addEventListener("click", runOperation);
operationSelect.addEventListener("change", updateOperationInput);

// Animation variables
const insertDelay = 500;
let insertTimeout = null;

let searchSteps = [];
let currentSearchStep = 0;
let searchTimeout = null;
const searchDelay = 500;

let deleteSteps = [];
let currentDeleteStep = 0;
let deleteTimeout = null;
const deleteDelay = 500;

let insertInOrderSteps = [];
let currentInsertInOrderStep = 0;
let insertInOrderTimeout = null;
const insertInOrderDelay = 500;

let reverseSteps = [];
let currentReverseStep = 0;
let reverseTimeout = null;
const reverseDelay = 500;

let clearSteps = [];
let currentClearStep = 0;
let clearTimeout = null;
const clearDelay = 500;

function createDoubleArrow(reversed = false) {
    const arrow = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    arrow.setAttribute("viewBox", "0 0 60 30");
    arrow.classList.add("list-arrow");

    arrow.innerHTML = reversed
    ? `
        <line x1="60" y1="8" x2="0" y2="8"
              stroke="currentColor" stroke-width="2"/>
        <path d="M 8 2 L 0 8 L 8 14"
              fill="none" stroke="currentColor" stroke-width="2"/>

        <line x1="0" y1="22" x2="60" y2="22"
              stroke="currentColor" stroke-width="2"/>
        <path d="M 52 16 L 60 22 L 52 28"
              fill="none" stroke="currentColor" stroke-width="2"/>
    `
    : `
        <line x1="0" y1="8" x2="60" y2="8"
              stroke="currentColor" stroke-width="2"/>
        <path d="M 52 2 L 60 8 L 52 14"
              fill="none" stroke="currentColor" stroke-width="2"/>

        <line x1="60" y1="22" x2="0" y2="22"
              stroke="currentColor" stroke-width="2"/>
        <path d="M 8 16 L 0 22 L 8 28"
              fill="none" stroke="currentColor" stroke-width="2"/>
    `;

    return arrow;
}

function createSingleArrow(pointLeft = false) {
    const arrow = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    arrow.setAttribute("viewBox", "0 0 60 20");
    arrow.classList.add("list-arrow");

    arrow.innerHTML = `
        <line x1="0" y1="10" x2="60" y2="10"
              stroke="currentColor" stroke-width="2"/>
        <path d="M 52 4 L 60 10 L 52 16"
              fill="none" stroke="currentColor" stroke-width="2"/>
    `;

    if (pointLeft) {
        arrow.innerHTML = `
            <g transform="rotate(180 30 10)">
                ${arrow.innerHTML}
            </g>
        `;
    }

    return arrow;
}

function drawList(
    highlightedNode = null,
    highlightType = "compare",
    reversedNodesCount = 0,
    visibleCount = Infinity
) {
    listContainer.innerHTML = "";

    if (list.head !== null && visibleCount > 0) {
        const leftNull = document.createElement("div");
        leftNull.classList.add("null-label", "left-null");
        leftNull.textContent = "NULL";

        listContainer.appendChild(leftNull);
        listContainer.appendChild(createSingleArrow(true));
    }

    let current = list.head;
    let count = 0;

    while (current !== null && count < visibleCount) {
        const nodeWrapper = document.createElement("div");
        nodeWrapper.classList.add("node-wrapper");

        const nodeElement = document.createElement("div");
        nodeElement.classList.add("list-node");
        nodeElement.textContent = current.value;

        if (reversedNodesCount > 0 &&
            reverseSteps.indexOf(current) < reversedNodesCount) {
            nodeElement.classList.add("list-reversed");
        }

        if (current === highlightedNode) {
            if (highlightType === "insert") {
                nodeElement.classList.add("list-insert");
            }
            else if (highlightType === "found") {
                nodeElement.classList.add("list-found");
            }
            else if (highlightType === "compare") {
                nodeElement.classList.add("list-search");
            }
            else if (highlightType === "delete") {
                nodeElement.classList.add("list-delete");
            }
        }

        const isHead = current === list.head;
        const isTail = current === list.tail ||
            count + 1 === visibleCount;

        const label = document.createElement("div");
        label.classList.add("node-label");

        if (isHead && isTail) {
            label.textContent = "HEAD / TAIL";
        }
        else if (isHead) {
            label.textContent = "HEAD";
        }
        else if (isTail) {
            label.textContent = "TAIL";
        }

        if (isHead) {
            nodeElement.classList.add("list-head");
        }

        if (isTail) {
            nodeElement.classList.add("list-tail");
        }

        nodeWrapper.appendChild(label);
        nodeWrapper.appendChild(nodeElement);
        listContainer.appendChild(nodeWrapper);

        if (current.next !== null &&
            count + 1 < visibleCount
        ) {
            const nextNode = current.next;

            const currentIndex = reverseSteps.indexOf(current);
            const nextIndex = reverseSteps.indexOf(nextNode);

            const reversing = reversedNodesCount > 0;

            const bothReversed = reversing &&
                currentIndex >= 0 &&
                nextIndex >= 0 &&
                currentIndex < reversedNodesCount &&
                nextIndex < reversedNodesCount;
            
            listContainer.appendChild(createDoubleArrow(bothReversed));
        }

        current = current.next;
        count++;
    }

    if (list.tail !== null && visibleCount > 0) {
        const rightNull = document.createElement("div");
        rightNull.classList.add("null-label");
        rightNull.textContent = "NULL";

        listContainer.appendChild(createSingleArrow());
        listContainer.appendChild(rightNull);
    }
}

function runOperation() {
    const operation = operationSelect.value;

    if (operation === "insert") {
        if (operationInput.value === "") {
            operationStatus.textContent = "Please enter a value.";

            return;
        }

        const value = Number(operationInput.value);

        list.insert(value);
        drawList(list.tail, "insert");

        operationStatus.textContent = 
            `Inserting ${value} at the end of the list.`;
        
        runOperationButton.disabled = true;

        insertTimeout = setTimeout(() => {
            drawList();

            operationStatus.textContent =
                `Inserted ${value} at the end of the list.`;
            
            insertTimeout = null;
            runOperationButton.disabled = false;
        }, insertDelay);
    }
    else if (operation === "search") {
        if (operationInput.value === "") {
            operationStatus.textContent = "Please enter a value.";

            return;
        }

        const value = Number(operationInput.value);

        runOperationButton.disabled = true;

        prepareSearch(value);
        playSearchStep();
    }
    else if (operation === "delete") {
        if (operationInput.value === "") {
            operationStatus.textContent = "Please enter a value.";

            return;
        }

        const value = Number(operationInput.value);

        runOperationButton.disabled = true;

        prepareDelete(value);
        playDeleteStep(value);
    }
    else if (operation === "insert-in-order") {
        if (operationInput.value === "") {
            operationStatus.textContent = "Please enter a value.";

            return;
        }

        const value = Number(operationInput.value);

        runOperationButton.disabled = true;

        prepareInsertInOrder(value);
        playInsertInOrderStep();
    }
    else if (operation === "reverse") {
        runOperationButton.disabled = true;

        prepareReverse();
        playReverseStep();
    }
    else if (operation === "clear") {
        runOperationButton.disabled = true;

        prepareClear();
        playClearStep();
    }
}

function updateOperationInput() {
    const operation = operationSelect.value;

    operationInput.style.display =
        operation === "reverse" || operation === "clear"
            ? "none"
            : "";
}

function prepareSearch(value) {
    searchSteps = [];
    currentSearchStep = 0;

    const result = list.search(value, (node) => {
        searchSteps.push({
            type: "compare",
            node: node
        });
    });

    searchSteps.push({
        type: result !== null ? "found" : "not-found",
        node: result
    });
}

function playSearchStep() {
    if (currentSearchStep >= searchSteps.length) {
        searchTimeout = null;
        runOperationButton.disabled = false;

        return;
    }

    const step = searchSteps[currentSearchStep];

    if (step.type === "compare") {
        drawList(step.node, "compare");
        operationStatus.textContent =
            `Checking node containing ${step.node.value}.`;
    }
    else if (step.type === "found") {
        drawList(step.node, "found");
        operationStatus.textContent =
            `Found ${step.node.value}.`;
    }
    else {
        drawList();
        operationStatus.textContent = "Value not found.";
    }

    currentSearchStep++;

    searchTimeout = setTimeout(playSearchStep, searchDelay);
}

function prepareDelete(value) {
    deleteSteps = [];
    currentDeleteStep = 0;

    let current = list.head;

    while (current !== null) {
        deleteSteps.push({
            type: "compare",
            node: current
        });

        if (current.value === value) {
            deleteSteps.push({
                type: "delete",
                node: current
            });

            return;
        }

        current = current.next;
    }

    deleteSteps.push({
        type: "not-found",
        node: null
    });
}

function playDeleteStep(value) {
    if (currentDeleteStep >= deleteSteps. length) {
        deleteTimeout = null;
        runOperationButton.disabled = false;

        return;
    }

    const step = deleteSteps[currentDeleteStep];

    if (step.type === "compare") {
        drawList(step.node, "compare");

        operationStatus.textContent =
            `Checking node containing ${step.node.value}.`;
    }
    else if (step.type === "delete") {
        drawList(step.node, "delete");

        operationStatus.textContent =
            `Deleting node containing ${step.node.value}.`;

        deleteTimeout = setTimeout(() => {
            list.delete(value);
            drawList();

            operationStatus.textContent =
                `Deleted ${value} from the list.`;
            
                deleteTimeout = null;
                runOperationButton.disabled = false;
        }, deleteDelay);

        return;
    }
    else {
        drawList();
        operationStatus.textContent =
            `${value} was not found in the list.`;
    }

    currentDeleteStep++;

    if (currentDeleteStep < deleteSteps.length) {
        deleteTimeout = setTimeout(
            () => playDeleteStep(value),
            deleteDelay
        );
    }
    else {
        deleteTimeout = null;
        runOperationButton.disabled = false;
    }
}

function prepareInsertInOrder(value) {
    insertInOrderSteps = [];
    currentInsertInOrderStep = 0;

    let current = list.head;

    while (current !== null && current.value < value) {
        insertInOrderSteps.push({
            type: "compare",
            node: current
        });

        current = current.next;
    }

    insertInOrderSteps.push({
        type: "insert",
        value: value
    });
}

function playInsertInOrderStep() {
    if (currentInsertInOrderStep >= insertInOrderSteps.length) {
        insertInOrderTimeout = null;
        runOperationButton.disabled = false;

        return;
    }

    const step = insertInOrderSteps[currentInsertInOrderStep];

    if (step.type === "compare") {
        drawList(step.node, "compare");

        operationStatus.textContent =
            `Checking node containing ${step.node.value}.`;
    }
    else if (step.type === "insert") {
        const newNode = list.insertInOrder(step.value);

        drawList(newNode, "insert");

        operationStatus.textContent =
            `Inserting ${step.value} in sorted order.`;
        
        insertInOrderTimeout = setTimeout(() => {
            drawList();

            operationStatus.textContent =
                `Inserted ${step.value} in sorted order.`;
            
            insertInOrderTimeout = null;
            runOperationButton.disabled = false;
        }, insertInOrderDelay);

        return;
    }

    currentInsertInOrderStep++;
    
    insertInOrderTimeout = setTimeout(
        playInsertInOrderStep,
        insertInOrderDelay
    );
}

function prepareReverse() {
    reverseSteps = [];
    currentReverseStep = 0;

    let current = list.head;

    while (current !== null) {
        reverseSteps.push(current);
        current = current.next;
    }
}

function playReverseStep() {
    if (currentReverseStep >= reverseSteps.length) {
        list.reverse();
        drawList();

        operationStatus.textContent = "List reversed.";
        
        reverseTimeout = null;
        runOperationButton.disabled = false;

        return;
    }

    const node = reverseSteps[currentReverseStep];

    currentReverseStep++;

    drawList(node, "compare", currentReverseStep);

    operationStatus.textContent =
        `Swapping next and prev pointers for node ${node.value}.`;
    
    reverseTimeout = setTimeout(playReverseStep, reverseDelay);
}

function prepareClear() {
    clearSteps = [];
    currentClearStep = 0;

    let current = list.head;

    while (current !== null) {
        clearSteps.push(current);
        current = current.next;
    }
}

function playClearStep() {
    if (currentClearStep >= clearSteps.length) {
        list.clear();
        drawList();

        operationStatus.textContent = "List cleared.";

        clearTimeout = null;
        runOperationButton.disabled = false;

        return;
    }

    const visibleCount = clearSteps.length - currentClearStep - 1;

    drawList(null, "compare", 0, visibleCount);

    operationStatus.textContent =
        `Removing node containing ${clearSteps[visibleCount].value}.`;

    currentClearStep++;

    clearTimeout = setTimeout(playClearStep, clearDelay);
}

const list = new DoublyLinkedList();

list.insert(10);
list.insert(20);
list.insert(30);

updateOperationInput();
drawList();