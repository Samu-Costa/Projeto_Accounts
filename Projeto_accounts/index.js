import inquirer from 'inquirer'
import chalk from 'chalk'
import fs, { mkdir } from 'fs'

function operation (){
    inquirer.prompt([{
        type: "list",
        name: "action",
        message: "O que você deseja fazer?",
        choices:[
            'Criar Conta',
            'Consultar Saldo',
            'Depositar',
            'Sacar',
            'Sair'
        ]
    }]).then((answer)=>{
        const action = answer['action'];
        switch(action){

            case "Criar Conta":
                createAccount();
                break
            case "Consultar Saldo":
                checkSaldo();
                break
            case "Depositar":
                deposit();
                break
            case "Sacar":
                withdraw();
                break
            case "Sair":
                leave();
                break
        }
    })
}

operation()

function createAccount (){
    console.log(chalk.bgGreen.black("Parabéns por escolher nosso banco!"));
    console.log(chalk.green("Defina as opções da sua conta a seguir"));
    buildAccount();
}

function buildAccount(){
    inquirer.prompt([
        {
            name: "nome",
            message: "Digite um nome para sua conta:"
        }
    ]).then((answer)=>{
        if(!fs.existsSync('accounts')){
            fs.mkdirSync('accounts');
        }

        const accountName = answer.nome;
        const accountPath = `accounts/${accountName}.json`;
        if(fs.existsSync(accountPath)){
            console.log(chalk.bgRed.black("Já existe uma conta com esse nome, utilize outro nome!"));
            operation();
            return
        }
        const conta = JSON.stringify({"nome": accountName, "saldo": 0 })
        fs.writeFile(`accounts/${accountName}.json` , conta, (erro)=>{
            if(erro){
                console.log(erro);
                operation();
                return
            }else{
                console.log(accountName);
                console.log(chalk.bgGreen("Parabéns, sua conta foi criada!"))
                operation();
                return
            }
        })
        })
    }


function checkSaldo(){
    inquirer.prompt([{
        name: "nomeAccount",
        message: "Qual o nome da sua conta?"
    }]).then((answer)=>{
        const nameAccount = answer.nomeAccount;
        fs.readFile(`accounts/${nameAccount}.json`, 'utf-8', (err,data)=>{
        if(err){
            console.log(chalk.bgRed("Não foi possível verificar o Saldo"));
            operation();
            return
        }else{
            const dados = JSON.parse(data);
            console.log(`Saldo do cliente ${dados.nome}: ${dados.saldo}`);
            operation();
            return
        }
    })
    })  
}

function deposit (){
    inquirer.prompt([{
        name: "nameAccount",
        message: "Qual o nome da sua conta?"
    },{
        name: "valor",
        message: "Qual o valor que você quer depositar?"
    }]).then((answer) => {
            if (isNaN(parseFloat(answer.valor))){
                console.log(chalk.bgRed("Esse não é um número válido, por favor tente novamente!"));
                operation();
                return
            }
            const nameAccount = answer.nameAccount;
            fs.readFile(`accounts/${nameAccount}.json`, 'utf-8', (err,data) => {
                if (err){
                    console.log(chalk.bgRed("Não foi Possível encontrar a conta, tente novamente!"));
                    operation()
                    return
                }else{
                    const Account = JSON.parse(data);
                    const value = parseFloat(answer.valor);
                    if(value >= 0){
                        const accountUpdated = addMoney(value,Account);
                        const conta = JSON.stringify(accountUpdated);
                        fs.writeFile(`accounts/${accountUpdated.nome}.json`, conta, (err) => {
                            if (err){
                                console.log(err);
                                operation();
                                return
                            }else{
                                console.log(chalk.bgGreen("O depósito foi realizado com sucesso!"));
                                operation();
                                return
                            }
                        })
                    }else{
                        console.log(chalk.bgGreen("Não é possível adicionar um valor negativo na conta, por favor tente novamente!"));
                        operation();
                        return
                    }
                    
                }
            })
        }).catch((err)=>{
            console.log(err);
        })
    }            


function withdraw (){
    inquirer.prompt([{
        name: "nameAccount",
        message: "Qual o nome da sua conta?"
    },{
        name: "valor",
        message: "Qual o valor que você quer sacar?"
    }]).then((answer) => {
        const nameAccount = answer.nameAccount;
        if (isNaN(parseFloat(answer.valor))){
                console.log(chalk.bgRed("Esse não é um número válido, por favor tente novamente!"));
                operation();
                return
        }
        fs.readFile(`accounts/${nameAccount}.json`, 'utf-8', (err,data)=>{
            if (err){
                console.log(chalk.bgRed("Não foi possível encontrar a conta, tente novamente!"));
                operation()
            }else{
                const Account = JSON.parse(data);
                const value = parseFloat(answer.valor);
                if (Account.saldo > 0 && Account.saldo > value){
                    const accountUpdated = withdrawMoney(value,Account);
                    const conta = JSON.stringify(accountUpdated);
                    fs.writeFile(`accounts/${accountUpdated.nome}.json`, conta, (err) =>{
                    if (err){
                        console.log(err);
                        operation();
                        return
                    }else{
                    console.log(chalk.bgGreen("O saque foi realizado com sucesso!"));
                    operation();
                    return  
                    }
                })
                }else{
                    console.log(chalk.bgRed("Você não possui Saldo suficiente, tente novamente!"));
                    operation();
                    return
                }     
            }
        })
    })
}

function addMoney(valor,account){
    account.saldo += valor;
    return account
}

function withdrawMoney(valor, account){
    account.saldo -= valor;
    return account;
}

function leave(){
    console.log(chalk.bgBlue("Obrigado por utilizar o Accounts!"));
    return
}