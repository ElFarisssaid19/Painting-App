const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const brushBtn = document.getElementById('brush');
const eraserBtn = document.getElementById('eraser');
const colorPicker = document.getElementById('colorPicker');
const brushSizeSlider = document.getElementById('brushSize');
const undoBtn = document.getElementById('undo');
const redoBtn = document.getElementById('redo');
const saveBtn = document.getElementById('save');
const brushStyleSelect = document.getElementById('brushStyle');
const canvasWidthInput = document.getElementById('canvasWidth');
const canvasHeightInput = document.getElementById('canvasHeight');
const resizeBtn = document.getElementById('resize');

let isDrawing = false;
let currentTool = 'brush';
let currentColor = '#000000';
let currentBrushSize = 5;
let currentBrushStyle = 'round';
let undoStack = [];
let redoStack = [];

// Initialize canvas
canvas.width = 800;
canvas.height = 600;

// Save initial state
saveState();

// Mouse events
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    canvas.dispatchEvent(mouseEvent);
});

canvas.addEventListener('touchend', (e) => {
    const mouseEvent = new MouseEvent('mouseup', {});
    canvas.dispatchEvent(mouseEvent);
});

// Tool buttons
brushBtn.addEventListener('click', () => {
    currentTool = 'brush';
    updateToolButtons();
});

eraserBtn.addEventListener('click', () => {
    currentTool = 'eraser';
    updateToolButtons();
});

// Color picker
colorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
});

// Brush size
brushSizeSlider.addEventListener('input', (e) => {
    currentBrushSize = parseInt(e.target.value);
});

// Brush style
brushStyleSelect.addEventListener('change', (e) => {
    currentBrushStyle = e.target.value;
});

// Undo/Redo buttons
undoBtn.addEventListener('click', undo);
redoBtn.addEventListener('click', redo);

// Save button
saveBtn.addEventListener('click', saveCanvas);

// Resize button
resizeBtn.addEventListener('click', resizeCanvas);

function updateToolButtons() {
    if (currentTool === 'brush') {
        brushBtn.style.backgroundColor = '#45a049';
        eraserBtn.style.backgroundColor = '#4CAF50';
    } else {
        brushBtn.style.backgroundColor = '#4CAF50';
        eraserBtn.style.backgroundColor = '#45a049';
    }
}

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function startDrawing(e) {
    isDrawing = true;
    const pos = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    draw(e);
}

function draw(e) {
    if (!isDrawing) return;
    
    const pos = getMousePos(e);
    
    ctx.lineCap = currentBrushStyle === 'round' ? 'round' : 'square';
    ctx.lineJoin = currentBrushStyle === 'round' ? 'round' : 'bevel';
    
    if (currentTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (currentBrushStyle === 'spray') {
        sprayEffect(pos.x, pos.y);
        return;
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = currentColor;
    }
    
    ctx.lineWidth = currentBrushSize;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
}

function stopDrawing() {
    if (isDrawing) {
        isDrawing = false;
        ctx.closePath();
        saveState();
    }
}

function sprayEffect(x, y) {
    const density = currentBrushSize * 10;
    for (let i = 0; i < density; i++) {
        const offsetX = (Math.random() - 0.5) * currentBrushSize * 2;
        const offsetY = (Math.random() - 0.5) * currentBrushSize * 2;
        const alpha = Math.random() * 0.5 + 0.1;
        
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = currentColor;
        ctx.globalAlpha = alpha;
        ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
    }
    ctx.globalAlpha = 1;
}

function saveState() {
    undoStack.push(canvas.toDataURL());
    if (undoStack.length > 20) {
        undoStack.shift();
    }
    redoStack = [];
}

function undo() {
    if (undoStack.length <= 1) return;
    
    redoStack.push(undoStack.pop());
    const state = undoStack[undoStack.length - 1];
    restoreState(state);
}

function redo() {
    if (redoStack.length === 0) return;
    
    const state = redoStack.pop();
    undoStack.push(state);
    restoreState(state);
}

function restoreState(state) {
    const img = new Image();
    img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };
    img.src = state;
}

function saveCanvas() {
    const link = document.createElement('a');
    link.download = 'my-painting.png';
    link.href = canvas.toDataURL();
    link.click();
}

function resizeCanvas() {
    const width = parseInt(canvasWidthInput.value);
    const height = parseInt(canvasHeightInput.value);
    
    if (width > 0 && height > 0) {
        // Save current state before resizing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        tempCtx.drawImage(canvas, 0, 0);
        
        // Resize canvas
        canvas.width = width;
        canvas.height = height;
        
        // Fill with white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw previous content
        ctx.drawImage(tempCanvas, 0, 0);
        
        // Save new state
        saveState();
    }
}

// Fill canvas with white background initially
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
saveState();
