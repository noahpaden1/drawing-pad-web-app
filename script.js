// canvas and context setup
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// ui elements
const colorPicker = document.getElementById('colorPicker');
const canvasColorPicker = document.getElementById('canvasColorPicker');
const lineWidthInput = document.getElementById('lineWidth');
const opacityInput = document.getElementById('opacity');
const penButton = document.getElementById('pen_mode_btn');
const brushButton = document.getElementById('brush_btn'); 
const eraserButton = document.getElementById('eraser_mode_btn');
const resetButton = document.getElementById('reset_btn');
const downloadButton = document.getElementById('download_btn');
const downloadButton2 = document.getElementById('download_btn2');
const notesTextarea = document.querySelector('.notes');

// drawing state variables
let isDrawing = false;
let color = '#000000';
let canvasColor = '#FFFFFF';
let lineWidth = Math.ceil(lineWidthInput.max * 0.1); // default to 10% of max value
let opacity = 1.0;
let lastX = 0;
let lastY = 0;
let allLines = [];

// set initial values on ui elements
lineWidthInput.value = lineWidth;

// load notes from localStorage on page load
window.addEventListener('load', () => {
    const savedNotes = localStorage.getItem('savedNotes');
    if (savedNotes) {
        notesTextarea.value = savedNotes;
    }
});

// save notes to localStorage whenever the textarea content changes
notesTextarea.addEventListener('input', () => {
    localStorage.setItem('savedNotes', notesTextarea.value);
});

// event listeners for drawing functionality
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', drawLine);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// event listeners for ui controls
colorPicker.addEventListener('input', updatePenColor);
canvasColorPicker.addEventListener('input', updateCanvasColor);
lineWidthInput.addEventListener('input', updateLineWidth);
opacityInput.addEventListener('input', updateOpacity);
penButton.addEventListener('click', setPenMode);
brushButton.addEventListener('click', setBrushMode); 
eraserButton.addEventListener('click', setEraserMode);
resetButton.addEventListener('click', resetCanvas);
downloadButton.addEventListener('click', downloadCanvas);
downloadButton2.addEventListener('click', downloadCanvasWithBG);

// function to start drawing on mouse down
function startDrawing(e) {
    isDrawing = true;
    allLines.push({
        color: color,
        lineWidth: lineWidth,
        opacity: opacity,
        points: [[e.offsetX, e.offsetY]]
    });
    [lastX, lastY] = [e.offsetX, e.offsetY];
}

// function to draw a line on mouse move
function drawLine(e) {
    if (!isDrawing) return;

    let currentLine = allLines[allLines.length - 1];
    currentLine.points.push([e.offsetX, e.offsetY]);

    redrawCanvas(); // redraw the entire canvas including background and lines
}

// function to redraw the entire canvas including background and all lines
function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillCanvasBackground(); // fill canvas with background color

    allLines.forEach(line => {
        ctx.lineWidth = line.lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = line.opacity; // set line opacity

        ctx.beginPath();
        ctx.moveTo(line.points[0][0], line.points[0][1]);

        for (let i = 1; i < line.points.length; i++) {
            ctx.lineTo(line.points[i][0], line.points[i][1]);
        }

        ctx.strokeStyle = line.color;
        ctx.stroke();
    });

    // reset globalalpha to 1.0 after drawing lines
    ctx.globalAlpha = 1.0;
}

//function to fill the canvas with background color
function fillCanvasBackground() {
    ctx.fillStyle = canvasColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// function to stop drawing on mouse up or mouse out
function stopDrawing() {
    isDrawing = false;
}

// function to update pen color based on color picker
function updatePenColor() {
    color = colorPicker.value;
}

// function to update canvas background color and reset canvas
function updateCanvasColor() {
    canvasColor = canvasColorPicker.value;
    fillCanvasBackground(); // redraw canvas with new background color
    resetCanvas(); // clear all lines and reset canvas completely
}

// function to update line width based on input slider
function updateLineWidth() {
    lineWidth = lineWidthInput.value;
}

// function to update line opacity based on input slider
function updateOpacity() {
    opacity = opacityInput.value;
}

// function to set pen mode
function setPenMode() {
    opacityInput.value = 1.0;
    lineWidthInput.value = Math.ceil(lineWidthInput.max * 0.1);
    color = "#000000";
    colorPicker.value = "#000000";
    updatePenColor();
    updateLineWidth();
}

// function to set brush mode
function setBrushMode() {
    opacityInput.value = 0.8;
    opacity = 0.8;
    lineWidthInput.value = Math.ceil(lineWidthInput.max * 0.8);
    color = "#000000";
    colorPicker.value = "#000000";
    updatePenColor();
    updateLineWidth();
}

// function to set eraser mode
function setEraserMode() {
    opacityInput.value = 1.0;
    opacity = 1.0;
    lineWidthInput.value = Math.ceil(lineWidthInput.max * 0.75);
    color = "black"; // set color to black
    updateLineWidth();
    
    // temporarily set pen color to canvas color
    color = canvasColorPicker.value;
    colorPicker.value = canvasColorPicker.value;
    updatePenColor();
}

// function to reset canvas
function resetCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillCanvasBackground();
    allLines = [];
}

// function to download canvas as image (excluding background)
function downloadCanvas() {
    const dataURL = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = 'my_drawing.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// function to download canvas as image (including background)
function downloadCanvasWithBG() {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    tempCtx.fillStyle = canvasColor;
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    allLines.forEach(line => {
        tempCtx.lineWidth = line.lineWidth;
        tempCtx.lineCap = 'round';
        tempCtx.lineJoin = 'round';
        tempCtx.globalAlpha = line.opacity;

        tempCtx.beginPath();
        tempCtx.moveTo(line.points[0][0], line.points[0][1]);

        for (let i = 1; i < line.points.length; i++) {
            tempCtx.lineTo(line.points[i][0], line.points[i][1]);
        }

        tempCtx.strokeStyle = line.color;
        tempCtx.stroke();
    });

    const dataURL = tempCanvas.toDataURL('image/png');

    const a = document.createElement('a');
    a.href = dataURL;
    a.download = 'my_drawing.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}