const ground = document.querySelector('.ground');
const speed = 50;
const chanagePX = 10;
const width = 30;

let members;
let checkpoints
let food
let mover = null
let pendingMembers

start()

function start() {
    ground.innerHTML = null
    members = [];
    food = null;
    pendingMembers = false
    addMember(0, 0, "right");
    makeFood()
    makeMover()
}

function addMember(left, top, direction, lastEl = null) {
    const el = document.createElement('div');
    el.classList.add('member');
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    ground.appendChild(el);
    return members.push({
        el,
        direction,
        top,
        left,
        isHead: lastEl === null,
        firstTime: lastEl !== null,
        checkpoints: [],
        parent: lastEl
    });
}

function move(el, elIndex) {
    let top = el.top
    let left = el.left

    if (el.firstTime) {
        el.firstTime = false;
        return
    }

    switch (el.direction) {
        case "top":
            top -= chanagePX
            break;
        case "left":
            left -= chanagePX
            break;
        case "right":
            left += chanagePX
            break;
        case "bottom":
            top += chanagePX
            break;
    }

    if (left >= ground.offsetWidth) {
        left = 0
    } else if (left <= -width) {
        left = ground.offsetWidth - width
    }

    if (top >= ground.offsetHeight) {
        top = 0
    } else if (top <= -width) {
        top = ground.offsetHeight
    }
    el.top = top;
    el.left = left;
    el.el.style.left = `${left}px`;
    el.el.style.top = `${top}px`;
    if (el.isHead) {
        if (food && Math.abs(top - food.top) <= (width - width / chanagePX) && Math.abs(left - food.left) <= (width - width / chanagePX)) {
            pendingMembers = true
            makeFood()
        }
        for (let i = 0; i < members.length; i++) {
            if (i === 0) {
                continue;
            }
            const m = members[i];
            if (Math.abs(top - m.top) < (width / 2) && Math.abs(left - m.left) < (width / 2)) {
                gameOver()
                return
            }
        }
    } else {
        const { parent } = el
        for (let index = 0; index < parent.checkpoints.length; index++) {
            const c = parent.checkpoints[index];
            if (top === c.top && left === c.left) {
                el.direction = c.direction
                parent.checkpoints.splice(index, 1);
                if (elIndex + 1 < members.length) {
                    el.checkpoints.push({
                        left, top, direction: c.direction
                    })
                }
                break;
            }
        }
    }
    if (elIndex + 1 === members.length && pendingMembers) {
        switch (el.direction) {
            case "top":
                addMember(el.left, el.top + width, el.direction, el)
                break;
            case "left":
                addMember(el.left + width, el.top, el.direction, el)
                break;
            case "right":
                addMember(el.left - width, el.top, el.direction, el)
                break;
            case "bottom":
                addMember(el.left, el.top - width, el.direction, el)
                break;
        }
        pendingMembers = false
    }
}

document.addEventListener('keyup', function (event) {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        return;
    }
    let direction
    switch (event.key) {
        case 'ArrowUp':
            direction = 'top'
            break;
        case 'ArrowDown':
            direction = 'bottom'
            break;
        case 'ArrowLeft':
            direction = 'left'
            break;
        case 'ArrowRight':
            direction = 'right'
            break;
    }
    const head = members[0]
    head.direction = direction
    if (members.length === 1) {
        return
    }
    head.checkpoints.push({
        left: head.left,
        top: head.top,
        direction,
    })
});

function makeFood() {
    if (food) {
        ground.removeChild(food.el)
    }
    const el = document.createElement('div');
    el.classList.add('food');
    const left = randomStep(0, ground.offsetWidth - width)
    const top = randomStep(0, ground.offsetHeight - width)
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    ground.appendChild(el);
    food = {
        el,
        left,
        top
    }
}

function randomStep(min, max) {
    const range = Math.floor((max - min) / chanagePX) + 1;
    const randomIndex = Math.floor(Math.random() * range);
    return min + randomIndex * chanagePX;
}

function makeMover() {
    mover = setInterval(() => {
        for (let index = 0; index < members.length; index++) {
            move(members[index], index);
        }
    }, speed);
}

function gameOver() {
    clearInterval(mover);
    Swal.fire({
        icon: "error",
        title: "اوه واه...",
        text: "متاسفانه شما باختید",

        confirmButtonColor: "#3085d6",
        confirmButtonText: "شروع مجدد"
    }).then((result) => {
        if (result.isConfirmed) {
            start()
        }
    });;
}