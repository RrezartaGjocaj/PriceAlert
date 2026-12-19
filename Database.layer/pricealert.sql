CREATE DATABASE IF NOT EXISTS pricealert;
USE pricealert;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Shporta, Njoftimi, PriceAlert, Klienti, Oferta, Cmimi, ProduktiMeIShitur, Produkti, Kategoria, NjesiaMatese, Qyteti, Marketi;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE Kategoria (
    kategoria_Id INT AUTO_INCREMENT PRIMARY KEY,
    emri         VARCHAR(50) NOT NULL,
    pershkrimi   VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE NjesiaMatese (
    njesiaM_Id INT AUTO_INCREMENT PRIMARY KEY,
    emri       VARCHAR(30) NOT NULL,
    simboli    VARCHAR(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Shporta (
    shporta_Id  INT AUTO_INCREMENT PRIMARY KEY,
    produkti_Id INT NOT NULL,
    sasia       INT NOT NULL DEFAULT 1 CHECK (sasia BETWEEN 1 AND 99),
    FOREIGN KEY (produkti_Id) REFERENCES Produkti(produkti_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Produkti (
    produkti_Id  INT AUTO_INCREMENT PRIMARY KEY,
    emri         VARCHAR(100) NOT NULL,
    pershkrimi   VARCHAR(255),
    kategoria_Id INT NOT NULL,
    njesiaM_Id   INT NOT NULL,
    FOREIGN KEY (kategoria_Id) REFERENCES Kategoria(kategoria_Id),
    FOREIGN KEY (njesiaM_Id)   REFERENCES NjesiaMatese(njesiaM_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ProduktiMeIShitur (
    pMeIShitur_Id INT AUTO_INCREMENT PRIMARY KEY,
    emri          VARCHAR(100) NOT NULL,
    produkti_Id   INT NOT NULL,
    FOREIGN KEY (produkti_Id) REFERENCES Produkti(produkti_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Marketi (
    marketi_Id INT AUTO_INCREMENT PRIMARY KEY,
    emri       VARCHAR(100) NOT NULL,
    lokacioni  VARCHAR(150)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Qyteti (
    qyteti_Id  INT AUTO_INCREMENT PRIMARY KEY,
    emri       VARCHAR(50) NOT NULL,
    zipKodi    INT,
    marketi_Id INT NOT NULL,
    FOREIGN KEY (marketi_Id) REFERENCES Marketi(marketi_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE Cmimi (
    cmimi_Id          INT AUTO_INCREMENT PRIMARY KEY,
    vleraECmimit      DECIMAL(10,2) NOT NULL,
    dataEPerditesimit DATETIME NOT NULL,
    marketi_Id        INT NOT NULL,
    produkti_Id       INT NOT NULL,
    FOREIGN KEY (marketi_Id)  REFERENCES Marketi(marketi_Id),
    FOREIGN KEY (produkti_Id) REFERENCES Produkti(produkti_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Oferta (
    oferta_Id      INT AUTO_INCREMENT PRIMARY KEY,
    dataEFillimit  DATETIME NOT NULL,
    cmimiFillestar DECIMAL(10,2) NOT NULL,
    cmimiFinal     DECIMAL(10,2) NOT NULL,
    marketi_Id     INT NOT NULL,
    produkti_Id    INT NOT NULL,
    FOREIGN KEY (marketi_Id)  REFERENCES Marketi(marketi_Id),
    FOREIGN KEY (produkti_Id) REFERENCES Produkti(produkti_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Klienti (
    klienti_Id INT AUTO_INCREMENT PRIMARY KEY,
    emri       VARCHAR(50) NOT NULL,
    mbiemri    VARCHAR(50) NOT NULL,
    emaili     VARCHAR(100) NOT NULL UNIQUE,
    nrTel      INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE PriceAlert (
    pAlert_Id       INT AUTO_INCREMENT PRIMARY KEY,
    cmimiIDeshiruar DECIMAL(10,2) NOT NULL,
    dataEKrijimit   DATETIME NOT NULL,
    statusi         VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    klienti_Id      INT NOT NULL,
    produkti_Id     INT NOT NULL,
    FOREIGN KEY (klienti_Id)  REFERENCES Klienti(klienti_Id),
    FOREIGN KEY (produkti_Id) REFERENCES Produkti(produkti_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE Njoftimi (
    njoftimi_Id   INT AUTO_INCREMENT PRIMARY KEY,
    mesazhi       VARCHAR(255) NOT NULL,
    dataEDergimit DATETIME NOT NULL,
    pAlert_Id     INT NOT NULL,
    FOREIGN KEY (pAlert_Id) REFERENCES PriceAlert(pAlert_Id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


INSERT INTO Kategoria (kategoria_Id, emri, pershkrimi) VALUES (1,'Bulmetore','Qumësht, kos, djathë'),(2,'Pije','Ujë, lëngje, kafe'),(3,'Bukë & Drithëra','Bukë, miell, oriz'),(4,'Fruta & Perime','Fruta dhe perime të freskëta'),(5,'Mish','Mish pule, viçi'),(6,'Ushqime bazë','Vaj, vezë, sheqer');
INSERT INTO NjesiaMatese (njesiaM_Id, emri, simboli) VALUES (1,'Kilogram','kg'),(2,'Litër','l'),(3,'Copë','copë'),(4,'Paketë','pako');
INSERT INTO Produkti (produkti_Id, emri, pershkrimi, kategoria_Id, njesiaM_Id) VALUES (1,'Qumësht i freskët 1L','Qumësht lope 2.8% yndyrë',1,2),(2,'Kos 1kg','Kos natyral',1,1),(3,'Djathë i bardhë 500g','Djathë lope në shëllirë',1,3),(4,'Bukë e bardhë 500g','Bukë e bërë me miell T-500',3,3),(5,'Miell T-400 1kg','Miell gruri',3,1),(6,'Oriz 1kg','Oriz me kokërr të gjatë',3,1),(7,'Ujë mineral 1.5L','Ujë natyral pa gaz',2,2),(8,'Lëng portokalli 1L','100% lëng frutash',2,2),(9,'Kafe e bluar 200g','Kafe turke e bluar',2,4),(10,'Mollë','Mollë të kuqe vendore',4,1),(11,'Banane','Banane të importuara',4,1),(12,'Domate','Domate të freskëta',4,1),(13,'Gjoks pule','Fileto gjoksi pule',5,1),(14,'Vezë 10 copë','Vezë pule klasi A',6,4),(15,'Vaj luledielli 1L','Vaj i rafinuar',6,2),(16,'Sheqer 1kg','Sheqer i bardhë kristal',6,1);
INSERT INTO ProduktiMeIShitur (pMeIShitur_Id, emri, produkti_Id) VALUES (1,'Më i shituri i muajit',1),(2,'Shitet më shumë në mëngjes',4),(3,'Zgjedhja e familjeve',14),(4,'Më i shituri në verë',7);
INSERT INTO Marketi (marketi_Id, emri, lokacioni) VALUES (1,'Viva Fresh','Rr. Agim Ramadani'),(2,'Interex','Rr. Bill Klinton'),(3,'Maxi','Rr. Remzi Ademaj'),(4,'ETC','Rr. Mbretëresha Teutë');
INSERT INTO Qyteti (qyteti_Id, emri, zipKodi, marketi_Id) VALUES (1,'Prishtinë',10000,1),(2,'Prishtinë',10000,2),(3,'Prizren',20000,3),(4,'Pejë',30000,4);
INSERT INTO Cmimi (cmimi_Id, vleraECmimit, dataEPerditesimit, marketi_Id, produkti_Id) VALUES (1,0.85,'2026-12-01 08:00:00',1,1),(2,1.29,'2026-12-01 08:00:00',1,2),(3,3.53,'2026-12-01 08:00:00',1,3),(4,0.48,'2026-12-01 08:00:00',1,4),(5,0.77,'2026-12-01 08:00:00',1,5),(6,1.55,'2026-12-01 08:00:00',1,6),(7,0.45,'2026-12-01 08:00:00',1,7),(8,1.83,'2026-12-01 08:00:00',1,8),(9,2.47,'2026-12-01 08:00:00',1,9),(10,1.01,'2026-12-01 08:00:00',1,10),(11,1.35,'2026-12-01 08:00:00',1,11),(12,1.19,'2026-12-01 08:00:00',1,12),(13,6.03,'2026-12-01 08:00:00',1,13),(14,1.97,'2026-12-01 08:00:00',1,14),(15,1.71,'2026-12-01 08:00:00',1,15),(16,0.91,'2026-12-01 08:00:00',1,16),(17,0.88,'2026-12-01 08:00:00',2,1),(18,1.21,'2026-12-01 08:00:00',2,2),(19,0.53,'2026-12-01 08:00:00',2,4),(20,0.71,'2026-12-01 08:00:00',2,5),(21,1.56,'2026-12-01 08:00:00',2,6),(22,0.40,'2026-12-01 08:00:00',2,7),(23,1.74,'2026-12-01 08:00:00',2,8),(24,2.46,'2026-12-01 08:00:00',2,9),(25,0.94,'2026-12-01 08:00:00',2,10),(26,1.37,'2026-12-01 08:00:00',2,11),(27,1.11,'2026-12-01 08:00:00',2,12),(28,5.81,'2026-12-01 08:00:00',2,13),(29,1.97,'2026-12-01 08:00:00',2,14),(30,1.62,'2026-12-01 08:00:00',2,15),(31,0.94,'2026-12-01 08:00:00',2,16),(32,0.91,'2026-12-01 08:00:00',3,1),(33,1.36,'2026-12-01 08:00:00',3,2),(34,3.59,'2026-12-01 08:00:00',3,3),(35,0.52,'2026-12-01 08:00:00',3,4),(36,0.82,'2026-12-01 08:00:00',3,5),(37,1.63,'2026-12-01 08:00:00',3,6),(38,0.49,'2026-12-01 08:00:00',3,7),(39,1.82,'2026-12-01 08:00:00',3,8),(40,1.07,'2026-12-01 08:00:00',3,10),(41,1.43,'2026-12-01 08:00:00',3,11),(42,1.26,'2026-12-01 08:00:00',3,12),(43,6.19,'2026-12-01 08:00:00',3,13),(44,2.07,'2026-12-01 08:00:00',3,14),(45,1.80,'2026-12-01 08:00:00',3,15),(46,0.97,'2026-12-01 08:00:00',3,16),(47,0.92,'2026-12-01 08:00:00',4,1),(48,1.26,'2026-12-01 08:00:00',4,2),(49,3.48,'2026-12-01 08:00:00',4,3),(50,0.46,'2026-12-01 08:00:00',4,4),(51,0.74,'2026-12-01 08:00:00',4,5),(52,1.61,'2026-12-01 08:00:00',4,6),(53,0.43,'2026-12-01 08:00:00',4,7),(54,2.43,'2026-12-01 08:00:00',4,9),(55,0.98,'2026-12-01 08:00:00',4,10),(56,1.42,'2026-12-01 08:00:00',4,11),(57,1.16,'2026-12-01 08:00:00',4,12),(58,1.93,'2026-12-01 08:00:00',4,14),(59,1.67,'2026-12-01 08:00:00',4,15),(60,0.98,'2026-12-01 08:00:00',4,16);
INSERT INTO Oferta (oferta_Id, dataEFillimit, cmimiFillestar, cmimiFinal, marketi_Id, produkti_Id) VALUES (1,'2026-12-01 00:00:00',6.03,4.82,1,13),(2,'2026-12-01 00:00:00',0.88,0.75,2,1),(3,'2026-12-01 00:00:00',1.63,1.22,3,6),(4,'2026-12-01 00:00:00',1.67,1.37,4,15),(5,'2026-12-01 00:00:00',2.47,2.17,1,9),(6,'2026-12-01 00:00:00',1.37,1.08,2,11);
INSERT INTO Klienti (klienti_Id, emri, mbiemri, emaili, nrTel) VALUES (1,'Klienti','Përdorues','klienti@pricealert.com',44123456);
INSERT INTO PriceAlert (pAlert_Id, cmimiIDeshiruar, dataEKrijimit, statusi, klienti_Id, produkti_Id) VALUES (1,5.00,'2026-12-02 10:00:00','ACTIVE',1,13);
INSERT INTO Shporta (shporta_Id, produkti_Id, sasia) VALUES (1,1,2),(2,4,1),(3,14,1);