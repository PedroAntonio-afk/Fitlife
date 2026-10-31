En el ciclo de vida del desarrollo de software moderno, el uso de sistemas de control de 

versiones distribuidos como Git se ha convertido en el estándar fundamental para la 

colaboración en equipo. Sin embargo, la facilidad con la que Git registra y distribuye el 

historial del código introduce un riesgo crítico de seguridad: el filtrado accidental de 

información sensible, secretos y credenciales de acceso. 


Un error común entre desarrolladores consiste en subir al repositorio archivos que 

contienen llaves API, credenciales de base de datos, certificados digitales o archivos de 

configuración local. Cuando un repositorio se sube a plataformas públicas como 

GitHub, GitLab o Bitbucket, cualquier secreto expuesto es indexado en segundos por 

bots automatizados que buscan activamente claves para vulnerar la infraestructura. 

Incluso en repositorios privados, subir credenciales representa un incumplimiento grave 

de normativas de seguridad (como OWASP, ISO 27001 o GDPR), ya que el personal 

no autorizado o terceros con acceso al código pueden comprometer los entornos de 

producción. 



## Archivos Sensibles  

Los archivos sensibles son aquellos que contienen información privada, estratégica, 

regulada o de carácter crítico cuya filtración puede ocasionar daños legales, 

reputacionales o económicos a una empresa, usuario o sistema. [1, 2] 



- Qué incluyen: 

  - Bases de datos con información personal identificable (PII como nombres, direcciones, números de documento). 

  - Registros médicos, financieros o fiscales de clientes o empleados. 

  - Propiedad intelectual, algoritmos propietarios o documentación interna de la arquitectura del software. 



## Archivos Secretos 



Los sistemas de gestión de secretos ayudan a combatir estas ciberamenazas, lo que 

permite a las organizaciones crear, controlar y proteger los secretos que utilizan 

entidades no humanas para acceder a los recursos de TI. Con las herramientas de 

gestión de secretos, los equipos de TI pueden proteger las credenciales no humanas a 

lo largo de su ciclo de vida, optimizando los flujos de trabajo automatizados y evitando 

filtraciones de datos, manipulación, robo y otros accesos no autorizados. 



**Credenciales de cuenta de servicio:** las cuentas de servicio permiten que las 

aplicaciones y los flujos de trabajo automatizados interactúen con los sistemas 

operativos. Las credenciales de la cuenta de servicio pueden incluir contraseñas, 

tokens de seguridad, tickets Kerberos y otros secretos. 



**Claves de API:** las claves de API permiten a los usuarios, aplicaciones y servicios 

verificarse en la interfaz de programación de aplicaciones (API). 



**Claves de cifrado:** las claves de cifrado permiten a los usuarios cifrar y descifrar 

datos. 



**Tokens de autenticación y autorización:** los tokens, como los que se usan en el 

protocolo OAuth, son piezas de información que pueden verificar la identidad de un 

usuario y determinar los recursos específicos a los que puede acceder. 



**Claves SSH (Secure Shell):** los servidores SSH emplean las claves SSH para 

identificar a un usuario o dispositivo mediante criptografía de clave pública. 



**Certificados PKI y claves privadas (SSL/TLS/mTLS):** los certificados emitidos por 

una autoridad de certificación y sus claves privadas asociadas autentican endpoints y 

establecen certificados y conexiones SSL/TLS cifrados, incluida la autenticación TLS 

mutua (mTLS). 



**Secretos arbitrarios:** datos confidenciales, incluyendo cualquier tipo de datos 

estructurados o no estructurados que pueden utilizarse para acceder a una 

aplicación o recurso. 



**Cadenas de conexión:** cadena de texto que contiene las instrucciones que necesita 

un programa informático para conectarse a una fuente de datos, como bases de 

datos, archivos u hojas de cálculo. 



**Otras claves criptográficas:** pueden incluir claves de código de autenticación de 

mensajes basado en hash (HMAC), claves de firma de código y otras claves privadas 

utilizadas para la firma o verificación. 



## Cómo funciona la gestión de secretos 



Un archivo .gitignore es un archivo de configuración utilizado en Git para indicar al 

sistema de control de versiones qué archivos o directorios deben ignorarse cuando los 

cambios se ponen en escena o se envían.  



Evita que los archivos innecesarios -como los temporales, los generados por el sistema 

o los relacionados con la construcción- abarroten tu repositorio. Mantener limpio tu 

repositorio facilita la colaboración y garantiza que sólo se haga un seguimiento de los 

archivos esenciales. 



El archivo .gitignore es un simple archivo de texto colocado en el directorio raíz de tu 

repositorio Git. Contiene patrones que indican a Git qué archivos o directorios debe 

ignorar. Estos patrones pueden personalizarse para adaptarse a las necesidades de tu 

proyecto, ayudándote a mantener un repositorio bien organizado. 



El proceso de gestión de secretos generalmente depende de herramientas de gestión 

de secretos. Estas herramientas, que pueden desplegarse on premises o como 

servicios en la nube, pueden ayudar a centralizar, automatizar y agilizar la creación, el 

uso, la rotación y la protección de secretos. 



Existen soluciones de gestión de secretos tanto comerciales como de código abierto. 

Las opciones de código abierto incluyen Infisical, mientras que las opciones 

comerciales incluyen CyberArk Conjur (que también tiene una edición de código 

abierto) y HashiCorp Vault (de HashiCorp, una empresa de IBM). 



## Gitignore  



El archivo .gitignore, es un archivo de texto que le dice a Git qué archivos o carpetas 

ignorar en un proyecto. 



Un archivo local .gitignore generalmente se coloca en el directorio raíz de un proyecto. 

También puedes crear un archivo global .gitignore, y cualquier entrada en ese archivo 

se ignorará en todos tus repositorios de Git.  



Para crear un archivo .gitignore local, crea un archivo de texto y asígnale el nombre 

".gitignore" (recuerda incluir el . al principio). Luego, edita este archivo según sea 

necesario. Cada nueva línea debe incluir un archivo o carpeta adicional que quieras 

que Git lo ignore. 



Las entradas de este archivo también pueden seguir un patrón coincidente: 

- `*` se utiliza como una coincidencia comodín. 

- `/` se usa para ignorar las rutas relativas al archivo .gitignore. 

- `#` es usado para agregar comentarios 



### ¿Cómo evitar el rastreo de archivos a los que previamente les has hecho "commit" desde el nuevo Gitignore? 



Para evitar el rastreo de un solo archivo, es decir, detener el rastreo del archivo, pero 

no borrarlo del sistema, utiliza:  



```bash

git rm --cached nombre-del-archivo

```



Para evitar el rastreo de todos los archivos en .gitignore: 

Primero haces "commit" de cualquier cambio de código pendiente, y luego ejecuta: 



```bash

git rm -r --cached 

```



Esto elimina los archivos modificados del índice (área de montaje), y luego ejecuta: 



```bash

git add . 

```



Haces "commit":  



```bash

git commit -m ".gitignore funciona correctamente" 

```



Para deshacer `git rm --cached nombre-del-archivo`, usa `git add nombre-del-archivo` 



## FUENTES 

* https://www.datacamp.com/es/tutorial/gitignore 

* https://www.ibm.com/mx-es/think/topics/secrets-management 

* https://www.powerdata.es/enmascaramientode-datos
