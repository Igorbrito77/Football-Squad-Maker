IMAGE_TAG=api_faculdade
CONTAINER_TAG=dev_faculdade
NETWORK_NAME=rede_faculdade

update: build
	docker stop ${CONTAINER_TAG} 
	docker rm ${CONTAINER_TAG} 
	docker run -d -p 8080:3000 --name ${CONTAINER_TAG}  --network ${NETWORK_NAME} ${IMAGE_TAG} . 
	docker start ${CONTAINER_TAG} 


build:
	docker build -f Dockerfile -t ${IMAGE_TAG} .


run:
	docker run -d -p 8080:3000 --name ${CONTAINER_TAG}  --network ${NETWORK_NAME} ${IMAGE_TAG} . 

stop:
	docker stop ${CONTAINER_TAG}


up:
	docker-compose up