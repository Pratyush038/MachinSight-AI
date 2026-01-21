import torch
from torchvision import datasets, transforms
import numpy as np
from torch.utils.data import DataLoader, Subset, TensorDataset

def get_dataset(dataset_name='cifar10', root='./data'):
    """
    Downloads and returns the training and test datasets.
    """
    if dataset_name == 'cifar10':
        transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5))
        ])
        train_dataset = datasets.CIFAR10(root=root, train=True, download=True, transform=transform)
        test_dataset = datasets.CIFAR10(root=root, train=False, download=True, transform=transform)
    elif dataset_name == 'mnist':
        transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize((0.1307,), (0.3081,))
        ])
        train_dataset = datasets.MNIST(root=root, train=True, download=True, transform=transform)
        test_dataset = datasets.MNIST(root=root, train=False, download=True, transform=transform)
    elif dataset_name == 'synthetic':
        # Generate random data: 1000 samples, 20 features, 10 classes
        X_train = torch.randn(1000, 20)
        y_train = torch.randint(0, 10, (1000,))
        X_test = torch.randn(200, 20)
        y_test = torch.randint(0, 10, (200,))
        
        train_dataset = TensorDataset(X_train, y_train)
        test_dataset = TensorDataset(X_test, y_test)
        
        # Monkey patch targets for splitting logic
        train_dataset.targets = y_train.tolist() 
        test_dataset.targets = y_test.tolist()
    else:
        raise ValueError(f"Dataset {dataset_name} not supported.")
    
    return train_dataset, test_dataset

def split_non_iid(dataset, num_clients, alpha=0.5):
    """
    Splits the dataset among clients using Dirichlet distribution for Non-IID settings.
    
    Args:
        dataset: The training dataset.
        num_clients: Number of clients to split the data between.
        alpha: Concentration parameter for Dirichlet distribution. 
               Lower alpha = More Non-IID (more skewed).
    
    Returns:
        dict_users: Dictionary where keys are client IDs and values are sets of image indices.
    """
    labels = np.array(dataset.targets)
    num_classes = 10
    idx_map = {k: np.where(labels == k)[0] for k in range(num_classes)}
    
    client_idcs = {i: [] for i in range(num_clients)}
    
    # For each class, distribute samples to clients based on Dirichlet distribution
    for k in range(num_classes):
        idx_k = idx_map[k]
        np.random.shuffle(idx_k)
        
        # Sample proportions from Dirichlet
        proportions = np.random.dirichlet(np.repeat(alpha, num_clients))
        
        # Balance: ensure we don't give 0 samples if possible, although Dirichlet handles existing probability
        # Scale proportions to number of samples in this class
        proportions = np.array([p * (len(idx_k) < num_clients / 10 and 1.0 / num_clients or p) for p in proportions])
        proportions = proportions / proportions.sum()
        proportions = (np.cumsum(proportions) * len(idx_k)).astype(int)[:-1]
        
        idx_k_split = np.split(idx_k, proportions)
        
        for i in range(num_clients):
            client_idcs[i].extend(idx_k_split[i].tolist())
            
    return client_idcs

def get_client_loaders(dataset, client_idcs, batch_size=32):
    """
    Returns a list of DataLoaders for each client.
    """
    loaders = []
    for i in client_idcs:
        subset = Subset(dataset, client_idcs[i])
        loaders.append(DataLoader(subset, batch_size=batch_size, shuffle=True))
    return loaders

def get_test_loader(dataset, batch_size=32):
    return DataLoader(dataset, batch_size=batch_size, shuffle=False)
