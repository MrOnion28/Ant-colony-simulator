# Ants simulator
This is a game where you place down food for the ants to collect and use. There are 3 types of ants: worker, soldier and queen. There are two different colonies (red and blue) each with their own sets of ants. The queen ant sits at their colonies nest and reproduces to create new workers and soldiers using deposited food. The worker ants are the smallest visible ants that run around the map randomly and also use their colony's ants' pheromones (depicted as tiles on the map) to try to find food. Workers leave pheromones while traversing the map. When the worker picks up food it carries it on its back making it appear yellow and it goes back to the nest to deposit it to be used for reproduction. The soldiers are bigger, faster, require less food and have better vision and stay somewhat close to their nest and seek out enemy ants to fight. Ants fight when they collide and the winner is whoever has more energy. Soldiers gain energy by eating food from their nest. Energy is lost through fights and walking around the map. The nests are depicted by large circles and are situated on the bottom-left of the map for red and top-right for blue. There is a graph in the top-left of the canvas showing the population of the red and blue ants. There are also smaller territories coloured by whichever colony controls them. This helps visualise which side has greater control of the whole area.

# Playing the game
Playing the game is very simple: just press the link below!

Controls: Left-click to place food

[Play demo here](https://peaceful-gelato-c794b4.netlify.app)

<img width="941" height="473" alt="image" src="https://github.com/user-attachments/assets/17a22e3e-b323-4252-bce6-ff1455d012eb" />

# AI use
AI was used to help me make my project but mainly it wasn't used for code. It was used instead to ask questions about how to implement different ideas in JavaScript and to improve the game quality like decreasing the number of needed game calculations by using a spatial grid.

