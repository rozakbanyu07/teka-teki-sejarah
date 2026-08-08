const words = ["MAJAPAHIT", "GAJAHMADA", "SRIWIJAYA", "SAMUDRA", "SUNDA", "MELAYU", "KUTAI", "TARUMANEGARA", "MATARAM", "SINGASARI", "BANTEN", "TIDORE", "TERNATE", "DEMAK", "GOWA"];

function generate() {
    for (let attempts = 0; attempts < 10000; attempts++) {
        const grid = Array(30).fill(null).map(() => Array(30).fill(' '));
        const placed = [];
        
        const shuffled = [...words];
        shuffled.sort(() => Math.random() - 0.5);
        
        const w0 = shuffled[0];
        const x0 = Math.floor((30 - w0.length)/2);
        const y0 = 15;
        for(let i=0; i<w0.length; i++) grid[y0][x0+i] = w0[i];
        placed.push({word: w0, x: x0, y: y0, dir: "across"});
        
        for(let i=1; i<shuffled.length; i++) {
            const w = shuffled[i];
            let options = [];
            
            for(let py=0; py<30; py++) {
                for(let px=0; px<30; px++) {
                    for(let dir of ["across", "down"]) {
                        let canPlace = true;
                        let intersections = 0;
                        
                        if (dir === "across" && px + w.length > 30) continue;
                        if (dir === "down" && py + w.length > 30) continue;
                        
                        if (dir === "across") {
                            if (px > 0 && grid[py][px-1] !== ' ') canPlace = false;
                            if (px + w.length < 30 && grid[py][px + w.length] !== ' ') canPlace = false;
                        } else {
                            if (py > 0 && grid[py-1][px] !== ' ') canPlace = false;
                            if (py + w.length < 30 && grid[py + w.length][px] !== ' ') canPlace = false;
                        }
                        
                        if (!canPlace) continue;

                        for(let j=0; j<w.length; j++) {
                            const cx = dir === "across" ? px + j : px;
                            const cy = dir === "across" ? py : py + j;
                            
                            if (grid[cy][cx] !== ' ' && grid[cy][cx] !== w[j]) {
                                canPlace = false;
                                break;
                            }
                            if (grid[cy][cx] === w[j]) {
                                intersections++;
                            } else {
                                if (dir === "across") {
                                    if (cy > 0 && grid[cy-1][cx] !== ' ') canPlace = false;
                                    if (cy < 29 && grid[cy+1][cx] !== ' ') canPlace = false;
                                } else {
                                    if (cx > 0 && grid[cy][cx-1] !== ' ') canPlace = false;
                                    if (cx < 29 && grid[cy][cx+1] !== ' ') canPlace = false;
                                }
                            }
                        }
                        
                        if (canPlace && intersections > 0) {
                            options.push({x: px, y: py, dir: dir, ints: intersections});
                        }
                    }
                }
            }
            
            if (options.length > 0) {
                options.sort((a,b) => b.ints - a.ints);
                const best = options[Math.floor(Math.random() * Math.min(3, options.length))]; 
                for(let j=0; j<w.length; j++) {
                    const cx = best.dir === "across" ? best.x + j : best.x;
                    const cy = best.dir === "across" ? best.y : best.y + j;
                    grid[cy][cx] = w[j];
                }
                placed.push({word: w, x: best.x, y: best.y, dir: best.dir});
            }
        }
        
        if (placed.length === 15) {
            console.log(JSON.stringify(placed, null, 2));
            for(let r=0; r<30; r++) {
               let row = grid[r].join('');
               if (row.trim().length > 0) console.log(r + " " + row);
            }
            return;
        }
    }
    console.log("Failed to place 15 words");
}
generate();
