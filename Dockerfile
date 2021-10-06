FROM nginx:1.17.1-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY  ./dist/ng-cv /usr/share/nginx/html

# docker rm --force ng-cv-container
# ng build --prod --sourceMap && docker build -t ng-cv-image . && docker rm --force ng-cv-container &&  docker run --name ng-cv-container -d -p 4200:80 ng-cv-image

