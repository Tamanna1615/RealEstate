# TODO: Add Backend Storage for Favorites and Messages

## 1. Backend Changes (server.js)
- [x] Add Mongoose schemas for Favorites and Messages
- [x] Add API endpoints for favorites: GET /api/favorites, POST /api/favorites
- [x] Add API endpoints for messages: GET /api/messages, POST /api/messages

## 2. Frontend Changes (ChatBox.js)
- [x] Replace localStorage with API calls for messages
- [x] Update useChat hook to fetch/send messages via API

## 3. Frontend Changes (Properties.js)
- [x] Replace localStorage with API calls for favorites
- [x] Update favs state to sync with backend

## 4. Testing
- [x] Test favorites saving/loading
- [x] Test messages saving/loading
- [x] Ensure existing features still work
