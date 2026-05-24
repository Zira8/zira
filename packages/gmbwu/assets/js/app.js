document.addEventListener('change',e=>{if(e.target.matches('input[type=file]')&&e.target.files[0]&&e.target.files[0].size>2*1024*1024){alert('Maximum file size is 2MB.');e.target.value='';}});
