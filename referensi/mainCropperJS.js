window.onload = function () {
	"use strict";
	let Cropper = window.Cropper;
	let URL = window.URL || window.webkitURL;
	let image = document.querySelector("#imgcroped");
	let inputFile = document.getElementById("twibbon-file");
	let borderFrame = document.getElementById("twibbon-frame-technology");
	let technology = document.getElementById("twibbon-technology");
	let business = document.getElementById("twibbon-business");
	let finance = document.getElementById("twibbon-finance");
	// let rotateL = document.getElementById("rotate-twb-l");
	// let rotateR = document.getElementById("rotate-twb-r");
	// let scale = document.getElementById("scale-twb");
	let save = document.getElementById("go-save-twibbon");
	let download = document.getElementById("save-download");
	let download2 = document.getElementById("copyed-caption");
	let fullname = document.getElementById("fullname");
	let school = document.getElementById("school");
	let motivation = document.getElementById("motivation");
	let caption = document.getElementById("my-caption");
	let simi = document.getElementById("similar").value;
	let fullnames = "*FULL NAME*";
	let major = "*MAJOR*";
	let motivations = "*YOUR MOTIVATION*";
	let sch = "*FROM SCHOOL*";
	let imgData;

	let id_twib = document.getElementById("id_twib").value;
	let base_url = document.getElementById("base_url").value;
	let options = {
		dragMode: "move",
		aspectRatio: 1,
		// viewMode: 3,
		autoCropArea: 1,
		restore: false,
		guides: false,
		center: false,
		highlight: false,
		cropBoxMovable: false,
		cropBoxResizable: false,
		toggleDragModeOnDblclick: false,
		borderFrame: borderFrame.src,
		ready: function (e) {
			let added = document.getElementsByClassName("cropper-view-box")[0];
			added.innerHTML = "";
			added.setAttribute(
				"style",
				"background: url('" +
					borderFrame.src +
					"'); background-size: cover;background-size: 100% 100%;"
			);
		},
		// cropstart: function (e) {
		//   console.log(e.type, e.detail.action);
		// },
		// cropmove: function (e) {
		//   console.log(e.type, e.detail.action);
		// },
		// cropend: function (e) {
		//   console.log(e.type, e.detail.action);
		// },
		// zoom: function (e) {
		//   console.log(e.type, e.detail.ratio);
		// },
		// crop: function (e) {
		//   let data = e.detail;
		//   console.log(e);
		// },
	};

	let cropper = null; //new Cropper(image, options);
	let originalImageURL = image.src;

	(function () {
		// if (cropper) {
		//   cropper.destroy();
		// }
		// cropper = new Cropper(image, options);
	})();

	inputFile.onchange = function () {
		let files = this.files;
		let file = files[0];
		image.src = URL.createObjectURL(file);

		if (cropper) {
			cropper.destroy();
		}

		cropper = new Cropper(image, options);
	};

	technology.onclick = function () {
		let myFrame = document.getElementById("twibbon-frame-technology");
		borderFrame.src = myFrame.src;
		major = "Computer Information";
		caption.value = myCaption(fullnames, major, motivations, sch);
	};

	business.onclick = function () {
		let myFrame = document.getElementById("twibbon-frame-business");
		borderFrame.src = myFrame.src;
		major = "Office Management";
		caption.value = myCaption(fullnames, major, motivations, sch);
	};

	finance.onclick = function () {
		let myFrame = document.getElementById("twibbon-frame-finance");
		borderFrame.src = myFrame.src;
		major = "Computerized Accounting";
		caption.value = myCaption(fullnames, major, motivations, sch);
	};

	// rotateL.onclick = function () {
	//   cropper.rotate(-90);
	// };

	// rotateR.onclick = function () {
	//   cropper.rotate(90);
	// };

	// scale.onclick = function () {
	//   let dataScale = this.getAttribute("data-status");

	//   if (this.getAttribute("data-status") == "true") {
	//     cropper.scale(-1, 1);
	//     this.setAttribute("data-status", false);
	//   } else {
	//     cropper.scale(1, 1);
	//     this.setAttribute("data-status", true);
	//   }
	// };

	save.onclick = function () {
		let finish = cropper.getCroppedCanvas({
			width: 1900,
			height: 1900,
			minWidth: 1000,
			minHeight: 1000,
			maxWidth: 1900,
			maxHeight: 1900,
			imageSmoothingEnabled: false,
			imageSmoothingQuality: "high",
		});

		let canvas = document.getElementById("canv-twibbon");
		let context = canvas.getContext("2d");

		let width = borderFrame.width;
		let height = borderFrame.height;
		canvas.width = 1900;
		canvas.height = 1900;

		context.drawImage(finish, 0, 1, 1900, 1900);
		let image1 = context.getImageData(0, 0, 1900, 1900);
		let imageData1 = image1.data;
		context.drawImage(borderFrame, 0, 0, 1900, 1900);
		let image2 = context.getImageData(0, 0, 1900, 1900);
		let imageData2 = image2.data;

		let pngUrl = (imgData = canvas
			.toDataURL("image/png")
			.replace("image/png", "image/octet-stream"));

		document.getElementById("my-result").innerHTML =
			'<img src="' + pngUrl + '" class="card-img-top">';
	};

	//~ download.onclick = function () {
		
		//~ var result = "";
		//~ var characters =
			//~ "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
		//~ var charactersLength = 30;
		//~ for (var i = 0; i < length; i++) {
			//~ result += characters.charAt(Math.floor(Math.random() * charactersLength));
		//~ }

		//~ const fileNameToSaveAs = result + "raja-twibon.png";
		//~ let downloadLink = document.createElement("a");
		//~ downloadLink.download = fileNameToSaveAs;
		//~ downloadLink.innerHTML = "Download File";
		//~ downloadLink.href = imgData;
		//~ downloadLink.click();

		//~ var url = base_url+"api/update";
		//~ jQuery.ajax({
			//~ type: "POST",
			//~ url: url,
			//~ data: {id: id_twib}
		//~ });

		// window.setTimeout( function(){
		// 	window.location = "https://shope.ee/6Kaj1cZY8d";
		// }, 3000);

		// if(simi>=7){
		// 	document.querySelector(".popup").classList.add("is-shown");
		// }
	//~ };
	
	download.onclick = async function () {
		try {
			// Tampilkan loading
			const loadingElement = document.getElementById('loading-indicator');
			if (loadingElement) loadingElement.style.display = 'block';

			// Generate random filename
			const randomString = () => {
				const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
				let result = '';
				for (let i = 0; i < 30; i++) {
					result += chars.charAt(Math.floor(Math.random() * chars.length));
				}
				return result;
			};

			const fileNameToSaveAs = randomString() + "raja-twibon.png";
			
			// Download gambar ke device user
			let downloadLink = document.createElement("a");
			downloadLink.download = fileNameToSaveAs;
			downloadLink.href = imgData;
			downloadLink.click();

			// Kirim gambar ke server
			const response = await fetch(imgData);
			const blob = await response.blob();
			
			const formData = new FormData();
			formData.append('image', blob, fileNameToSaveAs);
			formData.append('id_twib', id_twib);

			// Kirim ke endpoint API
			const uploadResponse = await fetch(base_url + "api/upkontributor", {
				method: 'POST',
				body: formData
			});

			const responseText = await uploadResponse.text();
			const data = JSON.parse(responseText);
			
			if(data.status === 'success') {
				console.log('Upload success:', data);
				
				// 1. Scroll ke bagian riwayat kontribusi
				document.getElementById('riwayat_kontribusi').scrollIntoView({
					behavior: 'smooth'
				});
				
				// 2. Reload hanya bagian riwayat kontribusi via AJAX
				const riwayatContainer = document.getElementById('riwayat_kontribusi');
				const response = await fetch(window.location.href, {
					headers: {
						'X-Requested-With': 'XMLHttpRequest' // Header untuk identifikasi AJAX
					}
				});
				
				if (response.ok) {
					const text = await response.text();
					// Buat DOM parser untuk ekstrak bagian yang diperlukan
					const parser = new DOMParser();
					const doc = parser.parseFromString(text, 'text/html');
					const newContent = doc.getElementById('riwayat_kontribusi').innerHTML;
					
					// Update konten
					riwayatContainer.innerHTML = newContent;
				} else {
					console.error('Gagal memuat ulang riwayat');
				}
				
			} else {
				console.error('Upload error:', data.message);
				alert('Upload gagal: ' + (data.message || 'Unknown error'));
			}

		} catch (error) {
			console.error('Error:', error);
			alert('Terjadi kesalahan: ' + error.message);
		} finally {
			// Sembunyikan loading
			const loadingElement = document.getElementById('loading-indicator');
			if (loadingElement) loadingElement.style.display = 'none';
		}
	};
	
	download2.onclick = async function () {
		try {
			// Tampilkan loading
			const loadingElement = document.getElementById('loading-indicator');
			if (loadingElement) loadingElement.style.display = 'block';

			// Generate random filename
			const randomString = () => {
				const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
				let result = '';
				for (let i = 0; i < 30; i++) {
					result += chars.charAt(Math.floor(Math.random() * chars.length));
				}
				return result;
			};

			const fileNameToSaveAs = randomString() + "raja-twibon.png";
			
			// Download gambar ke device user
			let downloadLink = document.createElement("a");
			downloadLink.download = fileNameToSaveAs;
			downloadLink.href = imgData;
			downloadLink.click();

			// Kirim gambar ke server
			const response = await fetch(imgData);
			const blob = await response.blob();
			
			const formData = new FormData();
			formData.append('image', blob, fileNameToSaveAs);
			formData.append('id_twib', id_twib);

			// Kirim ke endpoint API
			const uploadResponse = await fetch(base_url + "api/upkontributor", {
				method: 'POST',
				body: formData
			});

			const responseText = await uploadResponse.text();
			const data = JSON.parse(responseText);
			
			if(data.status === 'success') {
				console.log('Upload success:', data);
				
				// 1. Scroll ke bagian riwayat kontribusi
				document.getElementById('riwayat_kontribusi').scrollIntoView({
					behavior: 'smooth'
				});
				
				// 2. Reload hanya bagian riwayat kontribusi via AJAX
				const riwayatContainer = document.getElementById('riwayat_kontribusi');
				const response = await fetch(window.location.href, {
					headers: {
						'X-Requested-With': 'XMLHttpRequest' // Header untuk identifikasi AJAX
					}
				});
				
				if (response.ok) {
					const text = await response.text();
					// Buat DOM parser untuk ekstrak bagian yang diperlukan
					const parser = new DOMParser();
					const doc = parser.parseFromString(text, 'text/html');
					const newContent = doc.getElementById('riwayat_kontribusi').innerHTML;
					
					// Update konten
					riwayatContainer.innerHTML = newContent;
				} else {
					console.error('Gagal memuat ulang riwayat');
				}
				
			} else {
				console.error('Upload error:', data.message);
				alert('Upload gagal: ' + (data.message || 'Unknown error'));
			}

		} catch (error) {
			console.error('Error:', error);
			alert('Terjadi kesalahan: ' + error.message);
		} finally {
			// Sembunyikan loading
			const loadingElement = document.getElementById('loading-indicator');
			if (loadingElement) loadingElement.style.display = 'none';
		}
	};

	//~ download2.onclick = function () {
		
		//~ var result = "";
		//~ var characters =
			//~ "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
		//~ var charactersLength = 30;
		//~ for (var i = 0; i < length; i++) {
			//~ result += characters.charAt(Math.floor(Math.random() * charactersLength));
		//~ }


		//~ const fileNameToSaveAs = result + "raja-twibon.png";
		//~ let downloadLink = document.createElement("a");
		//~ downloadLink.download = fileNameToSaveAs;
		//~ downloadLink.innerHTML = "Download File";
		//~ downloadLink.href = imgData;
		//~ downloadLink.click();

		//~ var url = base_url+"api/update";
		//~ jQuery.ajax({
			//~ type: "POST",
			//~ url: url,
			//~ data: {id: id_twib}
		//~ });

		// window.setTimeout( function(){
		// 	window.location = "https://shope.ee/6Kaj1cZY8d";
		// }, 3000);
		
		// if(simi>=7){
		// 	document.querySelector(".popup").classList.add("is-shown");
		// }
	//~ };

	fullname.onkeyup = function () {
		let allow = filtName(`#${this.id}`, `#msg-${this.id}`);

		if (!allow) return false;

		fullnames = this.value.trim();
		caption.value = myCaption(fullnames, major, motivations);
	};

	school.onkeyup = function () {
		let allow = filtName(`#${this.id}`, `#msg-${this.id}`);

		if (!allow) return false;

		sch = this.value.trim();
		caption.value = myCaption(fullnames, major, motivations, sch);
	};

	motivation.onkeyup = function () {
		let allow = filtMsg(`#${this.id}`, `#msg-${this.id}`);

		if (!allow) return false;

		motivations = this.value.trim();
		caption.value = myCaption(fullnames, major, motivations, sch);
	};
};
