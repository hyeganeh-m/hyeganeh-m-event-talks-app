const fs = require('fs');
const path = require('path');

const talksDataPath = path.join(__dirname, 'data', 'talks.json');
const talksData = fs.readFileSync(talksDataPath, 'utf8');

const indexPath = path.join(__dirname, 'index.html');
let indexContent = fs.readFileSync(indexPath, 'utf8');

// Inject the talks data directly into the HTML
const dataScript = `
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            const talksData = ${talksData};
            const scheduleElement = document.getElementById('schedule');
            const searchInput = document.getElementById('searchInput');

            function renderSchedule(talks) {
                scheduleElement.innerHTML = '';

                let currentTime = new Date('2026-03-13T10:00:00');
                let talkCounter = 0;

                for (let i = 0; i < 7; i++) { // 6 talks + 1 lunch break
                    if (i === 3) { // Insert lunch break after the 3rd talk
                        const lunchEndTime = new Date(currentTime.getTime() + 60 * 60 * 1000);
                        scheduleElement.innerHTML += createBreakItem('Lunch Break', currentTime, lunchEndTime);
                        currentTime = lunchEndTime;
                        continue;
                    }
                    
                    if(talkCounter >= talks.length) continue;

                    const talk = talks[talkCounter];
                    const talkEndTime = new Date(currentTime.getTime() + 60 * 60 * 1000);

                    scheduleElement.innerHTML += createTalkItem(talk, currentTime, talkEndTime, talkCounter);

                    currentTime = new Date(talkEndTime.getTime() + 10 * 60 * 1000); // 10-minute transition
                    talkCounter++;
                }
            }

            function createTalkItem(talk, startTime, endTime, index) {
                const formattedStartTime = startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const formattedEndTime = endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return \`
                    <div class="accordion-item">
                        <h2 class="accordion-header" id="heading\${index}">
                            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse\${index}" aria-expanded="false" aria-controls="collapse\${index}">
                                <span class="talk-time">\${formattedStartTime} - \${formattedEndTime}</span> &nbsp;&mdash;&nbsp; \${talk.title}
                            </button>
                        </h2>
                        <div id="collapse\${index}" class="accordion-collapse collapse" aria-labelledby="heading\${index}" data-bs-parent="#schedule">
                            <div class="accordion-body">
                                <p class="talk-speakers">By: \${talk.speakers.join(', ')}</p>
                                <p>\${talk.description}</p>
                                <div class="talk-categories">
                                    \${talk.categories.map(cat => \`<span class="badge bg-secondary">\${cat}</span>\`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            function createBreakItem(title, startTime, endTime) {
                const formattedStartTime = startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const formattedEndTime = endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return \`
                    <div class="accordion-item">
                        <h2 class="accordion-header">
                            <button class="accordion-button collapsed bg-light" type="button" disabled>
                                <span class="talk-time">\${formattedStartTime} - \${formattedEndTime}</span> &nbsp;&mdash;&nbsp; \${title}
                            </button>
                        </h2>
                    </div>
                \`;
            }
            
            searchInput.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const filteredTalks = talksData.filter(talk => 
                    talk.categories.some(category => category.toLowerCase().includes(searchTerm))
                );
                renderSchedule(filteredTalks);
            });

            renderSchedule(talksData);
        });
    </script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
`;

indexContent = indexContent.replace('<script src="js/main.js"></script>', dataScript);

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)){
    fs.mkdirSync(distDir);
}

const distIndexPath = path.join(distDir, 'index.html');
fs.writeFileSync(distIndexPath, indexContent);

console.log('Build successful! The serverless website is at dist/index.html');
