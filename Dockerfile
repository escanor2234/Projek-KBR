# Backend CurriMap: FastAPI + Apache Jena Fuseki + Pellet (SWRL).
# Satu container menjalankan Fuseki (127.0.0.1:3030) dan uvicorn (0.0.0.0:8000).
FROM eclipse-temurin:21-jre-jammy

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    FUSEKI_VERSION=6.2.0 \
    FUSEKI_DATA=/data/fuseki \
    FUSEKI_URL=http://127.0.0.1:3030/onet \
    JAVA_TOOL_OPTIONS=-Xmx768m

RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-pip curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# Apache Jena Fuseki sebagai triple store + endpoint SPARQL.
RUN curl -fsSL "https://archive.apache.org/dist/jena/binaries/apache-jena-fuseki-${FUSEKI_VERSION}.tar.gz" -o /tmp/fuseki.tgz \
 && tar -xzf /tmp/fuseki.tgz -C /opt \
 && mv "/opt/apache-jena-fuseki-${FUSEKI_VERSION}" /opt/fuseki \
 && rm /tmp/fuseki.tgz \
 && chmod +x /opt/fuseki/fuseki-server

WORKDIR /app
COPY requirements.txt ./
RUN python3 -m pip install --no-cache-dir -r requirements.txt

COPY src ./src
COPY swrl ./swrl
COPY onet_elearning_ontology.ttl onet_elearning_abox.ttl onet_elearning_tbox.ttl ./
COPY deploy/entrypoint.sh /usr/local/bin/currimap-entrypoint
RUN chmod +x /usr/local/bin/currimap-entrypoint

EXPOSE 8000
ENTRYPOINT ["/usr/local/bin/currimap-entrypoint"]
