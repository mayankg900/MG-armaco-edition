start.onclick=async()=>chrome.runtime.sendMessage({target:'worker',cmd:'start',tab:(await chrome.tabs.query({active:true,currentWindow:true}))[0].id})
