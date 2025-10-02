$(document).ready(function() {
    // Function to update status counts for each city
    function updateStatusCounts(data) {
        // Clear existing status buttons
        $('.status-buttons').remove();
        
        // Create status buttons for each city
        data.cities.forEach(function(city) {
            const cityId = `city-${city.name.toLowerCase().replace(/\s+/g, '-')}`;
            const $cityCard = $(`#${cityId}`).closest('.card');
            
            // Count modems by status for this city
            const statusCounts = {
                online: 0,
                power_failure: 0,
                fiber_break: 0
            };
            
            city.towns.forEach(town => {
                town.modems.forEach(modem => {
                    statusCounts[modem.status] = (statusCounts[modem.status] || 0) + 1;
                });
            });
            
            // Create status buttons
            const $statusButtons = $(`
                <div class="status-buttons d-flex justify-content-between mt-2">
                    <button class="btn btn-sm btn-success flex-grow-1 mx-1" 
                            data-city="${city.name}" 
                            data-status="online">
                        Online: ${statusCounts.online || 0}
                    </button>
                    <button class="btn btn-sm btn-warning text-dark flex-grow-1 mx-1" 
                            data-city="${city.name}" 
                            data-status="power_failure">
                        Power: ${statusCounts.power_failure || 0}
                    </button>
                    <button class="btn btn-sm btn-danger flex-grow-1 mx-1" 
                            data-city="${city.name}" 
                            data-status="fiber_break">
                        Fiber: ${statusCounts.fiber_break || 0}
                    </button>
                </div>
            `);
            
            // Insert after city header
            $cityCard.find('.card-header').after($statusButtons);
        });
        
        // Add click handlers for status buttons
        $('.status-buttons button').on('click', function() {
            const city = $(this).data('city');
            const status = $(this).data('status');
            const statusText = $(this).text().split(':')[0].trim();
            const count = $(this).text().match(/\d+/)[0];
            
            // Show alert with status count
            alert(`${city} has ${count} modems with status: ${statusText}`);
        });
    }
    
    // Function to update modem status
    function updateModemStatus() {
        $.get('/api/modems/status', function(data) {
            // Update last updated time
            $('#last-updated').text(new Date().toLocaleTimeString());
            
            // Clear existing content
            $('.modem-list').each(function() {
                $(this).empty();
            });
            
            // Update each town's modem list
            data.cities.forEach(function(city) {
                const cityId = `city-${city.name.toLowerCase().replace(/\s+/g, '-')}`;
                
                city.towns.forEach(function(town) {
                    const $townElement = $(`#town-${town.id}`);
                    if ($townElement.length) {
                        if (town.modems.length === 0) {
                            $townElement.html('<div class="text-muted">No modems found</div>');
                            return;
                        }
                        
                        const $list = $('<div class="list-group"></div>');
                        
                        town.modems.forEach(function(modem) {
                            const statusClass = `status-${modem.status.replace('_', '-')}`;
                            const badgeClass = `badge-${modem.status.replace('_', '-')}`;
                            const statusText = modem.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                            
                            const $item = $(`
                                <div class="list-group-item list-group-item-action">
                                    <div class="d-flex w-100 justify-content-between">
                                        <h6 class="mb-1">${modem.name}</h6>
                                        <small class="${statusClass}">
                                            <span class="status-badge ${badgeClass}"></span>
                                            ${statusText}
                                        </small>
                                    </div>
                                    <p class="mb-1 small text-muted">IP: ${modem.ip_address}</p>
                                    <small class="text-muted">Last seen: ${modem.last_seen}</small>
                                </div>
                            `);
                            
                            $list.append($item);
                        });
                        
                        $townElement.html($list);
                    }
                });
            });
            
            // Update status counts and buttons
            updateStatusCounts(data);
            
            // Update summary counts
            updateSummaryCounts(data);
        }).fail(function() {
            console.error('Failed to update modem status');
        });
    }
    
    // Function to update summary counts
    function updateSummaryCounts(data) {
        let totalOnline = 0;
        let totalPowerFailure = 0;
        let totalFiberBreak = 0;
        
        data.cities.forEach(city => {
            city.towns.forEach(town => {
                town.modems.forEach(modem => {
                    if (modem.status === 'online') totalOnline++;
                    else if (modem.status === 'power_failure') totalPowerFailure++;
                    else if (modem.status === 'fiber_break') totalFiberBreak++;
                });
            });
        });
        
        // Update the summary cards if they exist
        if ($('#summary-online').length) {
            $('#summary-online').text(totalOnline);
            $('#summary-power-failure').text(totalPowerFailure);
            $('#summary-fiber-break').text(totalFiberBreak);
        } else {
            // Add summary cards if they don't exist
            $('.container').prepend(`
                <div class="row mb-4">
                    <div class="col-md-4">
                        <div class="card text-white bg-success">
                            <div class="card-body">
                                <h5 class="card-title">Online</h5>
                                <h2 id="summary-online">${totalOnline}</h2>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card text-white bg-warning">
                            <div class="card-body">
                                <h5 class="card-title">Power Failure</h5>
                                <h2 id="summary-power-failure">${totalPowerFailure}</h2>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card text-white bg-danger">
                            <div class="card-body">
                                <h5 class="card-title">Fiber Break</h5>
                                <h2 id="summary-fiber-break">${totalFiberBreak}</h2>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        }
    }
    
    // Initial load
    updateModemStatus();
    
    // Update every 30 seconds
    setInterval(updateModemStatus, 30000);
    
    // Add tooltips
    $('[data-bs-toggle="tooltip"]').tooltip();
});
