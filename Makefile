.PHONY: run stop

run:
	pkill -f "http.server 8765" 2>/dev/null; true
	python3 -m http.server 8765 --directory . &
	sleep 1 && curl -sf http://localhost:8765 >/dev/null && echo "Server ready at http://localhost:8765"
	open http://localhost:8765

stop:
	pkill -f "http.server 8765"
