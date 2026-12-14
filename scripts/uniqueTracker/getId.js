/*window.addEventListener("DOMContentLoaded", () => {
    // create a local storage variable to store the unique ID if it doesn't exist
    if (!localStorage.getItem("uniqueId")) {
        const uniqueId = generateUniqueId();
        localStorage.setItem("uniqueId", uniqueId);
        uploadUniqueId();
    }
})*/

function generateUniqueId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2);
    console.log({ timestamp, random, new: timestamp + random });
    return timestamp + random;
}

async function uploadUniqueId() {
    let backendUrl = "";
    try {
        let getRespose = await fetch(backendUrl, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        let data = await getRespose.json();
        console.log("Unique ID uploaded successfully:", data);

    } catch (e) {
        console.error("Error uploading unique ID:", e);
    }
}