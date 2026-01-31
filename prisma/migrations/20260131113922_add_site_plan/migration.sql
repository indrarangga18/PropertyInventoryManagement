-- CreateTable
CREATE TABLE "SitePlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Property" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "unitNumber" TEXT NOT NULL,
    "landSize" REAL NOT NULL,
    "buildingSize" REAL NOT NULL,
    "price" REAL NOT NULL,
    "direction" TEXT NOT NULL,
    "cluster" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "x" REAL NOT NULL DEFAULT 0,
    "y" REAL NOT NULL DEFAULT 0,
    "sitePlanId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Property_sitePlanId_fkey" FOREIGN KEY ("sitePlanId") REFERENCES "SitePlan" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Property" ("buildingSize", "cluster", "createdAt", "direction", "id", "landSize", "price", "status", "unitNumber", "updatedAt", "x", "y") SELECT "buildingSize", "cluster", "createdAt", "direction", "id", "landSize", "price", "status", "unitNumber", "updatedAt", "x", "y" FROM "Property";
DROP TABLE "Property";
ALTER TABLE "new_Property" RENAME TO "Property";
CREATE UNIQUE INDEX "Property_unitNumber_key" ON "Property"("unitNumber");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
