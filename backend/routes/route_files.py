import pandas as pd
from constants import *
from fastapi import APIRouter, UploadFile

files_router = APIRouter()


def read_file(file_name: str):
    df = pd.read_csv(file_name, sep=",")

    value_col = df[CRED_DEBT_SCHEME[2]].str.replace(",", ".")
    df[CRED_DEBT_SCHEME[2]] = value_col

    df = df[df[CRED_DEBT_SCHEME[1]] != "Pagamento recebido"]
    return df


@files_router.get(
    "/teste",
)
def teste():
    df = read_file("teste.csv")
    print(df)


@files_router.post("/uploadfile")
async def upload_file(file: UploadFile):

    df = pd.read_csv(file.file)

    print(df)

    df.to_csv("enviado_por_upload.csv", index=False)
    return {f"{file.filename}"}
